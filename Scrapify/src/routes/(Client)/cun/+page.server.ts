import prismaClient from '@/server/prisma';
import { fail, type Actions } from '@sveltejs/kit';
import { findCardHolder } from '@/server/cardHolder';
import { findCunPart } from '@/cun/catalog';
import { cunSaveSchema } from '@/cun/saveSchema';
import { extractPartNumber } from '@/utils/partLookup';
import { translateFieldErrors } from '@/utils/zod';
import { translate } from '$lib/i18n/server';

export const actions = {
	save: async ({ request, locals }) => {
		const rawData = Object.fromEntries(await request.formData());

		const result = cunSaveSchema.safeParse(rawData);
		if (!result.success) {
			return fail(400, {
				success: false,
				message: translate(locals.locale, 'server.validationFailed'),
				error: translateFieldErrors(
					result.error.flatten((issue) => issue.message).fieldErrors,
					locals.locale
				)
			});
		}
		const { scan, operator, cavity, defects } = result.data;

		// Project and material come from the part number again; the client is not trusted.
		const part = findCunPart(extractPartNumber(scan));
		if (!part) {
			return fail(400, {
				success: false,
				message: translate(locals.locale, 'cun.unknownLabel'),
				error: translate(locals.locale, 'server.validationFailed')
			});
		}

		const operatorCardId = Number(operator);
		if (!Number.isSafeInteger(operatorCardId) || operatorCardId <= 0) {
			return fail(400, {
				success: false,
				message: translate(locals.locale, 'server.invalidOperator'),
				error: translate(locals.locale, 'server.loginAgain')
			});
		}

		try {
			// Same rule as Assembly scan: only a card from the register (operator or user) may save.
			if (!(await findCardHolder(operatorCardId))) {
				return fail(403, {
					success: false,
					message: translate(locals.locale, 'server.operatorNotVerified'),
					error: translate(locals.locale, 'server.loginAgain')
				});
			}

			// Nested create runs as one transaction: the part never ends up without its defects.
			await prismaClient.cunNokPart.create({
				data: {
					scan,
					partNumber: part.partNumber,
					project: part.project,
					material: part.material,
					cavity,
					createdBy: operator,
					defects: {
						create: defects.map(({ section, defectKey }) => ({ section, defectKey }))
					}
				}
			});
			return { success: true, message: translate(locals.locale, 'cun.saved') };
		} catch (err) {
			console.error('Failed to save CUN NOK part:', err);
			return fail(500, {
				success: false,
				message: translate(locals.locale, 'cun.saveFailed'),
				error: translate(locals.locale, 'server.tryAgainOrContact')
			});
		}
	}
} satisfies Actions;
