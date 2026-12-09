import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import { buildXlsxSheets, type XlsxSheet } from '@/utils/xlsx.server';

type Person = { name: string; age: number };
type Tally = { label: string; done: boolean; at: Date };

const people: XlsxSheet<Person> = {
	name: 'People',
	rows: [{ name: 'Ann', age: 31 }],
	columns: [
		{ header: 'Name', value: (row) => row.name },
		{ header: 'Age', value: (row) => row.age }
	]
};

const tallies: XlsxSheet<Tally> = {
	name: 'Tallies',
	rows: [{ label: 'x', done: true, at: new Date(2026, 0, 15, 8, 30) }],
	columns: [
		{ header: 'Label', value: (row) => row.label },
		{ header: 'Done', value: (row) => row.done },
		{ header: 'At', value: (row) => row.at }
	]
};

function read(buffer: Buffer) {
	return XLSX.read(buffer, { type: 'buffer', cellDates: true });
}

describe('buildXlsxSheets', () => {
	it('writes sheets in the given order with their names and typed cells', () => {
		const workbook = read(buildXlsxSheets([people, tallies]));

		expect(workbook.SheetNames).toEqual(['People', 'Tallies']);
		const first = workbook.Sheets.People;
		expect([first.A1.v, first.B1.v]).toEqual(['Name', 'Age']);
		expect(first.A2).toMatchObject({ t: 's', v: 'Ann' });
		expect(first.B2).toMatchObject({ t: 'n', v: 31 });
		const second = workbook.Sheets.Tallies;
		expect(second.B2).toMatchObject({ t: 'b', v: true });
		expect(second.C2.t).toBe('d');
	});

	it('keeps a header-only sheet for empty rows', () => {
		const workbook = read(buildXlsxSheets([{ ...people, rows: [] }]));
		expect(XLSX.utils.sheet_to_json(workbook.Sheets.People, { header: 1 })).toEqual([
			['Name', 'Age']
		]);
	});
});
