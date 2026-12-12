import { randomUUID } from 'node:crypto';
import prismaClient from '@/server/prisma';
import { fail, type Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { matchDmcWithMask } from '@/utils/serverHelp';
import { describeHiddenReason, getHiddenReason } from '@/utils/partGroupVisibility';
import { saveQuantityScrapSchema, saveScrapSchema, translateFieldErrors } from '@/utils/zod';
import { quantityScrapLabelPrefix } from '@/utils/quantityScrap';
import { loadOperatorHistory } from './_components/utils/history.server';
import { findCardHolder } from '@/server/cardHolder';
import { denyUnlessLabelAllowed, getAllowedLabelIds } from '@/server/operatorLabelAccess';
import { dateTimeLocalTimeDb } from '@/utils/index';
import { translate } from '$lib/i18n/server';
import { withScrapCodeTranslations } from '@/server/scrapCodeTranslations';
import type { ExistingRebuild } from './_components/ScrapManager.svelte';

async function findMatchingLabels(barcode: string) {
	const labelGroups = await prismaClient.labelGroup.findMany({
		include: {
			groups: { include: { materials: true, scrapCodes: true }, orderBy: { isRebuild: 'desc' } }
		}
	});
	return labelGroups.filter((labelGroup) => matchDmcWithMask(barcode, labelGroup.code).isMatch);
}

/** Latest rebuild saved under this exact DMC; a DMC can be rebuilt only once. */
async function findExistingRebuild(dmc: string): Promise<ExistingRebuild | null> {
	const record = await prismaClient.scrapRecord.findFirst({
		where: { dmc, isRebuild: true },
		select: { createdAt: true, createdBy: true },
		orderBy: { createdAt: 'desc' }
	});
	return record
		? { createdAt: dateTimeLocalTimeDb(record.createdAt), createdBy: record.createdBy }
		: null;
}

/** Quantity scrap labels with scrap code translations attached (shown in the reason combobox). */
async function findQuantityScrapLabels() {
	const labels = await prismaClient.labelGroup.findMany({
		where: {
			code: { startsWith: quantityScrapLabelPrefix },
			groups: { some: {} }
		},
		include: {
			groups: { include: { materials: true, scrapCodes: true }, orderBy: { isRebuild: 'desc' } }
		},
		orderBy: { code: 'asc' }
	});
	return withScrapCodeTranslations(labels);
}

export const load = (async () => {
	return { quantityScrapLabels: await findQuantityScrapLabels() };
}) satisfies PageServerLoad;

export const actions = {
	/** Quantity scrap labels the card holder may use; all of them when unrestricted. */
	allowedQuantityScrapLabels: async ({ request, locals }) => {
		const formData = await request.formData();
		const operator = String(formData.get('operator') ?? '').trim();
		const cardId = /^\d+$/.test(operator) ? Number(operator) : NaN;
		if (!Number.isSafeInteger(cardId) || cardId <= 0) {
			return fail(400, {
				success: false,
				message: translate(locals.locale, 'server.invalidOperator'),
				error: translate(locals.locale, 'server.loginAgain')
			});
		}

		try {
			const [allowedIds, labels] = await Promise.all([
				getAllowedLabelIds(cardId),
				findQuantityScrapLabels()
			]);
			return {
				success: true,
				message: translate(locals.locale, 'server.labelsLoaded'),
				labels: allowedIds === null ? labels : labels.filter((label) => allowedIds.has(label.id))
			};
		} catch (err) {
			console.error('Failed to load allowed quantity scrap labels:', err);
			return fail(500, {
				success: false,
				message: translate(locals.locale, 'server.labelsLoadFailed'),
				error: translate(locals.locale, 'server.tryAgainOrContact')
			});
		}
	},
	history: async ({ request, locals }) => {
		const formData = await request.formData();
		const operator = String(formData.get('operator') ?? '').trim();
		// Digits only: `Number()` would also accept forms like "1e3" that never match `createdBy`.
		const parsedCardId = /^\d+$/.test(operator) ? Number(operator) : NaN;
		if (!Number.isSafeInteger(parsedCardId) || parsedCardId <= 0) {
			return fail(400, {
				success: false,
				message: translate(locals.locale, 'server.invalidOperator'),
				error: translate(locals.locale, 'server.loginAgain')
			});
		}

		try {
			// `createdBy` holds the card ID string exactly as sent when saving.
			const history = await loadOperatorHistory(operator);
			return {
				success: true,
				message: translate(locals.locale, 'server.historyLoaded'),
				...history
			};
		} catch (err) {
			console.error('Failed to load operator history:', err);
			return fail(500, {
				success: false,
				message: translate(locals.locale, 'server.historyLoadFailed'),
				error: translate(locals.locale, 'server.tryAgainOrContact')
			});
		}
	},
	scanDmc: async ({ request, locals }) => {
		const formData = await request.formData();
		const barcode = String(formData.get('barcode') ?? '').trim();

		if (!barcode) {
			return fail(400, {
				success: false,
				message: translate(locals.locale, 'server.validationTitle'),
				error: translate(locals.locale, 'server.emptyCode')
			});
		}

		try {
			const matchedLabels = await findMatchingLabels(barcode);
			if (matchedLabels.length === 0) {
				return fail(404, {
					success: false,
					message: translate(locals.locale, 'server.errorTitle'),
					error: translate(locals.locale, 'server.noMaskMatch', { barcode })
				});
			}

			if (matchedLabels.length > 1) {
				return fail(409, {
					success: false,
					message: translate(locals.locale, 'server.ambiguousScanTitle'),
					error: translate(locals.locale, 'server.ambiguousScan', { barcode })
				});
			}

			// Without a valid card the scan stays open (as before); saving always requires a card.
			const operator = String(formData.get('operator') ?? '').trim();
			if (/^\d+$/.test(operator) && Number.isSafeInteger(Number(operator))) {
				const cardId = Number(operator);
				const cardHolder = await findCardHolder(cardId);
				if (cardHolder) {
					const denied = await denyUnlessLabelAllowed(
						cardId,
						cardHolder.fullName,
						matchedLabels[0],
						locals.locale
					);
					if (denied) return denied;
				}
			}

			const [existingRebuild, [match]] = await Promise.all([
				findExistingRebuild(barcode),
				withScrapCodeTranslations([matchedLabels[0]])
			]);

			return {
				success: true,
				message: translate(locals.locale, 'server.dmcFound', { barcode }),
				warning: existingRebuild
					? translate(locals.locale, 'server.rebuildWarning', {
							createdAt: existingRebuild.createdAt,
							createdBy: existingRebuild.createdBy
						})
					: undefined,
				data: { label: barcode, match, existingRebuild }
			};
		} catch (err) {
			console.error('Failed to scan DMC label:', err);
			return fail(500, {
				success: false,
				message: translate(locals.locale, 'server.labelLoadFailed'),
				error: translate(locals.locale, 'server.tryAgainOrContact')
			});
		}
	},
	saveScrap: async ({ request, locals }) => {
		const rawData = Object.fromEntries(await request.formData());

		const result = saveScrapSchema.safeParse(rawData);
		if (!result.success) {
			return fail(400, {
				success: false,
				message: translate(locals.locale, 'server.validationFailed'),
				error: translateFieldErrors(
					result.error.flatten((issue) => issue.message).fieldErrors,
					locals.locale
				),
				values: rawData
			});
		}
		const { dmc, isRebuild, operator, scrapPayload } = result.data;

		try {
			const operatorCardId = Number(operator);
			if (!Number.isSafeInteger(operatorCardId) || operatorCardId <= 0) {
				return fail(400, {
					success: false,
					message: translate(locals.locale, 'server.invalidOperator'),
					error: translate(locals.locale, 'server.loginAgain')
				});
			}

			const [matchedLabels, cardHolder, existingRebuild] = await Promise.all([
				findMatchingLabels(dmc),
				findCardHolder(operatorCardId),
				isRebuild ? findExistingRebuild(dmc) : null
			]);

			if (!cardHolder) {
				return fail(403, {
					success: false,
					message: translate(locals.locale, 'server.operatorNotVerified'),
					error: translate(locals.locale, 'server.loginAgain')
				});
			}

			if (matchedLabels.length !== 1) {
				return fail(matchedLabels.length === 0 ? 404 : 409, {
					success: false,
					message:
						matchedLabels.length === 0
							? translate(locals.locale, 'server.labelNotFound')
							: translate(locals.locale, 'server.ambiguousScanTitle'),
					error:
						matchedLabels.length === 0
							? translate(locals.locale, 'server.noMaskMatch', { barcode: dmc })
							: translate(locals.locale, 'server.ambiguousScan', { barcode: dmc })
				});
			}
			const denied = await denyUnlessLabelAllowed(
				operatorCardId,
				cardHolder.fullName,
				matchedLabels[0],
				locals.locale
			);
			if (denied) return denied;

			// Re-checked on save: the scan may be stale, or the form submitted twice.
			if (existingRebuild) {
				return fail(409, {
					success: false,
					message: translate(locals.locale, 'server.rebuildExistsTitle'),
					error: translate(locals.locale, 'server.rebuildExists', {
						dmc,
						createdAt: existingRebuild.createdAt,
						createdBy: existingRebuild.createdBy
					})
				});
			}

			const groupsById = new Map(matchedLabels[0].groups.map((group) => [group.id, group]));
			// if (
			// 	isRebuild &&
			// 	scrapPayload.filter(
			// 		(row) => row.selectedScrapCode != null && groupsById.get(row.groupId)?.isRebuild
			// 	).length > 1
			// ) {
			// 	return fail(400, {
			// 		success: false,
			// 		message: 'Neplatná voľba rebuild skupín.',
			// 		error: 'V režime rebuild môže mať dôvod scrapu zvolená iba jedna rebuild skupina.'
			// 	});
			// }

			const visibilityContext = { mode: isRebuild ? 'rebuild' : 'scrap', dmc } as const;

			for (const row of scrapPayload) {
				const group = groupsById.get(row.groupId);
				if (!group) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidPartGroup'),
						error: translate(locals.locale, 'server.labelDataChanged')
					});
				}

				// A part group hidden by a visibility rule (scrap flag, missing QAD identity, rebuild side) can neither be scrapped nor be a cause.
				const hiddenReason = getHiddenReason(group, visibilityContext);
				if (hiddenReason) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidPartGroup'),
						error: describeHiddenReason(hiddenReason, group.interfaceName, locals.locale)
					});
				}

				// An other component row's own code is ignored (it gets its cause's code below).
				const hasSelectedScrapCode = Boolean(row.selectedScrapCode) && !row.isOtherComponent;
				if (!hasSelectedScrapCode && !row.isOtherComponent && !row.isOtherVariant) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.missingScrapReasonTitle'),
						error: translate(locals.locale, 'server.missingScrapReason')
					});
				}

				// A flagged group has no Other component scrap code, so it can never be the main reason in a rebuild.
				if (isRebuild && group.cannotBeMainReason && (hasSelectedScrapCode || row.isOtherVariant)) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidScrapReason'),
						error: translate(locals.locale, 'server.cannotBeRebuildCause', {
							interfaceName: group.interfaceName
						})
					});
				}

				const selectedScrapCode = hasSelectedScrapCode
					? group.scrapCodes.find((scrapCode) => scrapCode.code === row.selectedScrapCode)
					: undefined;

				if (hasSelectedScrapCode && !selectedScrapCode) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidScrapReason'),
						error: translate(locals.locale, 'server.scrapCodeNotAssigned')
					});
				}
				if (
					row.isOtherVariant &&
					!group.materials.some((material) => material.material === row.replacementPartMaterial)
				) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidReplacementMaterialTitle'),
						error: translate(locals.locale, 'server.invalidReplacementMaterial')
					});
				}
			}

			// Other component rows get the Other component scrap code of their cause, read from the DB.
			// The schema already guarantees the cause is another row of this payload with a selected reason.
			const otherComponentCodes = new Map<number, { code: string; description: string | null }>();
			for (const row of scrapPayload) {
				if (!row.isOtherComponent || row.otherComponentCauseGroupId == null) continue;
				const causeGroup = groupsById.get(row.otherComponentCauseGroupId);
				const causeCode = causeGroup?.scrapCodes.find((scrapCode) => scrapCode.isOtherComponent);
				const causeHiddenReason = causeGroup && getHiddenReason(causeGroup, visibilityContext);
				if (causeGroup && causeHiddenReason) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidOtherComponentCause'),
						error: describeHiddenReason(causeHiddenReason, causeGroup.interfaceName, locals.locale)
					});
				}
				// In rebuild the cause is always the main reason, which only a rebuild group can carry.
				if (isRebuild && causeGroup && !causeGroup.isRebuild) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidOtherComponentCause'),
						error: translate(locals.locale, 'server.otherComponentCauseRebuildOnly')
					});
				}
				if (isRebuild && causeGroup?.cannotBeMainReason) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidOtherComponentCause'),
						error: translate(locals.locale, 'server.cannotBeRebuildCause', {
							interfaceName: causeGroup.interfaceName
						})
					});
				}
				if (!causeGroup || !causeCode) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.missingOtherComponentCodeTitle'),
						error: translate(locals.locale, 'server.missingOtherComponentCode', {
							interfaceName: causeGroup?.interfaceName ?? ''
						})
					});
				}
				otherComponentCodes.set(row.groupId, causeCode);
			}

			// One ID shared by every record of this submit; generated here, never taken from the client.
			const payloadRecId = randomUUID();
			const recordsToInsert = scrapPayload.map((row) => {
				const otherComponentCode = otherComponentCodes.get(row.groupId);
				return {
					dmc,
					payloadRecId,
					partGroupId: row.groupId,
					scrapCode: otherComponentCode ? otherComponentCode.code : row.selectedScrapCode || null,
					scrapCodeDescription: otherComponentCode
						? otherComponentCode.description
						: row.selectedScrapDescription || null,
					isRebuild,
					isOtherComponent: row.isOtherComponent,
					replacementPartMaterial: row.isOtherVariant ? row.replacementPartMaterial : null,
					quantity: 1,
					description: '',
					createdBy: operator
				};
			});

			await prismaClient.scrapRecord.createMany({
				data: recordsToInsert
			});
			return {
				success: true,
				message: translate(locals.locale, 'server.scrapSaved', { dmc })
			};
		} catch (err) {
			console.error('Failed to save scrap records:', err);
			return fail(500, {
				success: false,
				message: translate(locals.locale, 'server.scrapSaveFailed'),
				error: translate(locals.locale, 'server.tryAgainOrContact')
			});
		}
	},
	saveQuantityScrap: async ({ request, locals }) => {
		const rawData = Object.fromEntries(await request.formData());
		const result = saveQuantityScrapSchema.safeParse(rawData);
		if (!result.success) {
			return fail(400, {
				success: false,
				message: translate(locals.locale, 'server.validationFailed'),
				error: translateFieldErrors(
					result.error.flatten((issue) => issue.message).fieldErrors,
					locals.locale
				),
				values: rawData
			});
		}

		const { dmc, labelGroupId, operator, scrapPayload } = result.data;

		try {
			const operatorCardId = Number(operator);
			if (!Number.isSafeInteger(operatorCardId) || operatorCardId <= 0) {
				return fail(400, {
					success: false,
					message: translate(locals.locale, 'server.invalidOperator'),
					error: translate(locals.locale, 'server.loginAgain')
				});
			}

			const [quantityScrapLabel, cardHolder] = await Promise.all([
				prismaClient.labelGroup.findUnique({
					where: { id: labelGroupId },
					include: {
						groups: {
							include: { materials: true, scrapCodes: true },
							orderBy: { isRebuild: 'desc' }
						}
					}
				}),
				findCardHolder(operatorCardId)
			]);

			if (!cardHolder) {
				return fail(403, {
					success: false,
					message: translate(locals.locale, 'server.operatorNotVerified'),
					error: translate(locals.locale, 'server.loginAgain')
				});
			}

			if (!quantityScrapLabel) {
				return fail(404, {
					success: false,
					message: translate(locals.locale, 'server.quantityLabelNotFoundTitle'),
					error: translate(locals.locale, 'server.quantityLabelNotFound')
				});
			}

			const denied = await denyUnlessLabelAllowed(
				operatorCardId,
				cardHolder.fullName,
				quantityScrapLabel,
				locals.locale
			);
			if (denied) return denied;

			if (
				!quantityScrapLabel.code.startsWith(quantityScrapLabelPrefix) ||
				quantityScrapLabel.code !== dmc ||
				quantityScrapLabel.groups.length === 0
			) {
				return fail(400, {
					success: false,
					message: translate(locals.locale, 'server.invalidQuantityLabelTitle'),
					error: translate(locals.locale, 'server.invalidQuantityLabel')
				});
			}

			const groupsById = new Map(quantityScrapLabel.groups.map((group) => [group.id, group]));
			const records = [];
			for (const row of scrapPayload) {
				const group = groupsById.get(row.groupId);
				if (!group) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidPartGroup'),
						error: translate(locals.locale, 'server.quantityGroupNotUnderLabel')
					});
				}
				// The part number and scrap code must still belong to the part group (the page may be stale).
				const material = group.materials.find(
					(material) => material.material === row.replacementPartMaterial
				);
				if (!material) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidReplacementMaterialTitle'),
						error: translate(locals.locale, 'server.invalidReplacementMaterial')
					});
				}
				const scrapCode = group.scrapCodes.find((code) => code.code === row.selectedScrapCode);
				if (!scrapCode) {
					return fail(400, {
						success: false,
						message: translate(locals.locale, 'server.invalidScrapReason'),
						error: translate(locals.locale, 'server.scrapCodeNotAssigned')
					});
				}
				records.push({ row, partNumber: material.material, scrapCode });
			}

			// One ID shared by every record of this submit; generated here, never taken from the client.
			const payloadRecId = randomUUID();
			await prismaClient.scrapRecord.createMany({
				data: records.map(({ row, partNumber, scrapCode }) => ({
					dmc,
					payloadRecId,
					partGroupId: row.groupId,
					scrapCode: scrapCode.code,
					// Read from the DB, never taken from the form.
					scrapCodeDescription: scrapCode.description ?? null,
					isRebuild: false,
					isOtherComponent: false,
					replacementPartMaterial: partNumber,
					quantity: row.quantity,
					description: '',
					createdBy: operator
				}))
			});

			return {
				success: true,
				message: translate(locals.locale, 'server.quantityScrapSaved', { dmc })
			};
		} catch (err) {
			console.error('Failed to save quantity scrap records:', err);
			return fail(500, {
				success: false,
				message: translate(locals.locale, 'server.quantityScrapSaveFailed'),
				error: translate(locals.locale, 'server.tryAgainOrContact')
			});
		}
	}
} satisfies Actions;
