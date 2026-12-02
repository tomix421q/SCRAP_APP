import prismaClient from '@/server/prisma';
import type { Actions, PageServerLoad } from './$types';
import { error, fail } from '@sveltejs/kit';
import { requireRole } from '@/utils/serverHelp';
import { checkMissingScrapCodeTranslations } from '@/server/scrapCodeTranslations';

export const load = (async (event) => {
	const page = Number(event.url.searchParams.get('page') ?? '1');
	const limit = 100;
	const skip = (page - 1) * limit;

	try {
		const [totalUsers, totalScrapCode, totalParts, totalOperators, totalLogs] = await Promise.all([
			prismaClient.user.count(),
			prismaClient.vScrapCodes.count(),
			prismaClient.vParts.count(),
			prismaClient.operator.count(),
			prismaClient.activityLogs.count()
		]);

		const totalPagesLogs = Math.ceil(totalLogs / limit);
		const getLogsPromise = prismaClient.activityLogs.findMany({
			skip: skip,
			take: limit,
			include: { user: true, operator: true },
			orderBy: {
				timestamp: 'desc'
			}
		});
		return {
			totalUsers,
			totalScrapCode,
			totalParts,
			totalOperators,
			getLogsPromise,
			totalLogs,
			totalPagesLogs
		};
	} catch (err: any) {
		throw error(500, {
			message: `${err}`
		});
	}
}) satisfies PageServerLoad;

export const actions = {
	/** Read-only report of scrap codes used by part groups without SK/EN description in `vScrapCodes`. */
	checkScrapCodeTranslations: async (event) => {
		const access = await requireRole(event, ['ADMIN', 'MODERATOR']);
		if (!access.ok) return access.failure;
		try {
			return {
				success: true,
				translationsCheck: await checkMissingScrapCodeTranslations()
			};
		} catch (err: any) {
			return fail(500, {
				success: false,
				message: 'Could not check translations.',
				error: err.message ?? 'Unknown error'
			});
		}
	}
} satisfies Actions;
