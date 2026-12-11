<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog/index';
	import { Badge } from '@/components/ui/badge';
	import Button from '@/components/ui/button/button.svelte';
	import PartGroupPreviewBody from '@/components/molecules/PartGroupPreviewBody.svelte';
	import { dateTimeLocalTimeDb } from '@/utils/index';
	import {
		isOtherVariant,
		scrapRecordColumns,
		scrapRecordType,
		scrapRecordTypeBadgeVariant,
		type ScrapRecordColumnKey,
		type ScrapRecordRow
	} from '../columns';

	/** Read-only modal of a scrap record; open while `record` is set, closing clears it. */
	let {
		record = $bindable(null),
		operatorNames
	}: { record: ScrapRecordRow | null; operatorNames: Record<string, string> } = $props();

	const labels = new Map(scrapRecordColumns.map((column) => [column.key, column.label]));
	const label = (key: ScrapRecordColumnKey) => labels.get(key) ?? key;
	const yesNo = (value: boolean) => (value ? 'Yes' : 'No');
	const empty = '—';

	function text(value: string | null | undefined) {
		return value?.trim() || empty;
	}

	function exportedText(row: ScrapRecordRow) {
		if (!row.QADExported) return 'No';
		return row.exportedAt ? `Yes · ${dateTimeLocalTimeDb(row.exportedAt)}` : 'Yes';
	}

	const rows = $derived.by(() => {
		if (!record) return [];
		const reason = [record.scrapCode, record.scrapCodeDescription].filter(Boolean).join(' · ');
		const operator = [record.createdBy, operatorNames[record.createdBy]]
			.filter(Boolean)
			.join(' · ');
		return [
			{ label: label('scrapCode'), value: text(reason) },
			{ label: label('otherComponent'), value: yesNo(record.isOtherComponent) },
			{ label: label('otherVariant'), value: yesNo(isOtherVariant(record)) },
			{ label: label('replacementPart'), value: text(record.replacementPartMaterial) },
			{ label: label('quantity'), value: String(record.quantity) },
			{ label: label('createdBy'), value: text(operator) },
			{ label: label('createdAt'), value: dateTimeLocalTimeDb(record.createdAt) },
			{ label: label('exported'), value: exportedText(record) },
			{ label: label('payloadRecId'), value: text(record.payloadRecId) }
		];
	});
	const type = $derived(record ? scrapRecordType(record) : null);
</script>

<Dialog.Root
	open={record !== null}
	onOpenChange={(open) => {
		if (!open) record = null;
	}}
>
	<Dialog.Content class="max-h-[92vh] overflow-y-auto sm:max-w-5xl">
		<Dialog.Title class="sr-only">Scrap record detail</Dialog.Title>
		<Dialog.Description class="sr-only">Read-only view of the scrap record.</Dialog.Description>
		{#if record && type}
			<dl class="grid grid-cols-[10rem_1fr] gap-x-4 gap-y-1.5 text-sm">
				<dt class="text-muted-foreground">{label('dmc')}</dt>
				<dd class="min-w-0 break-words">{text(record.dmc)}</dd>
				<dt class="text-muted-foreground">{label('type')}</dt>
				<dd><Badge variant={scrapRecordTypeBadgeVariant[type]}>{type}</Badge></dd>
				{#each rows as row (row.label)}
					<dt class="text-muted-foreground">{row.label}</dt>
					<dd class="min-w-0 break-words">{row.value}</dd>
				{/each}
			</dl>
			<PartGroupPreviewBody id={record.partGroupId} />
		{/if}
		<Dialog.Footer>
			<Button type="button" variant="secondary" onclick={() => (record = null)}>Close</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
