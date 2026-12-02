/**
 * Lists scrap codes used by part groups that have no SK / EN description in the `vScrapCodes` view
 * or no NE / UK description in `src/lib/i18n/scrapCodeDescriptions.json`.
 *
 * Run by hand: `npm run i18n:check-scrap-codes`
 *
 * When: after adding scrap codes to part groups, and before enabling a new language.
 * What to do with the output:
 * - "chýba SK/EN popis" / "chýba vo view": send to the person who maintains the `vScrapCodes` view
 *   (the line supervisor) so they fill in `Reason_Description_SK` / `Reason_Description_EN`.
 * - "chýba NE/UK popis": add the code to `src/lib/i18n/scrapCodeDescriptions.json` in this repo.
 * Exit code: 0 when nothing is missing, 1 when some codes are missing.
 *
 * READ-ONLY: only `findMany` is used. Not part of `npm run check`, the build or the tests.
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaMssql } from '@prisma/adapter-mssql';
import {
	findMissingScrapCodeTranslations,
	formatMissingReport
} from '../src/lib/i18n/missingScrapCodeTranslations.ts';
import repoDescriptions from '../src/lib/i18n/scrapCodeDescriptions.json' with { type: 'json' };

const adapter = new PrismaMssql({
	user: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	database: process.env.DB_NAME,
	server: process.env.DB_HOST!,
	port: Number(process.env.DB_PORT) || 1433,
	options: { encrypt: true, trustServerCertificate: true }
});
const prisma = new PrismaClient({ adapter });

try {
	const [scrapCodes, viewRows] = await Promise.all([
		prisma.partGroupScrapCodes.findMany({
			select: {
				code: true,
				description: true,
				partGroup: { select: { name: true, vProject: true } }
			}
		}),
		prisma.vScrapCodes.findMany({
			select: {
				Reason_Code: true,
				Reason_Description: true,
				Reason_Description_SK: true,
				Reason_Description_EN: true,
				Reason_Process_EN: true
			}
		})
	]);

	const usages = scrapCodes.map((item) => ({
		code: item.code,
		description: item.description,
		partGroup: item.partGroup.name,
		vProject: item.partGroup.vProject
	}));
	const missing = findMissingScrapCodeTranslations(usages, viewRows, repoDescriptions);
	const checkedCodes = new Set(usages.map((usage) => usage.code)).size;

	console.log(formatMissingReport(missing, checkedCodes));
	process.exitCode = missing.length > 0 ? 1 : 0;
} finally {
	await prisma.$disconnect();
}
