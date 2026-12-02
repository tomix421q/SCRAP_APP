import prismaClient from '@/server/prisma';
import type { Actions, PageServerLoad } from './$types';
import { error, fail } from '@sveltejs/kit';
import { requireRole } from '@/utils/serverHelp';
import { describeError } from '@/utils/describeError';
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
	/** Read-only report of scrap codes used by part groups without SK/EN (view) or NE/UK (repo JSON) description. */
	checkScrapCodeTranslations: async (event) => {
		const access = await requireRole(event, ['ADMIN', 'MODERATOR']);
		if (!access.ok) return access.failure;
		try {
			return {
				success: true,
				translationsCheck: await checkMissingScrapCodeTranslations()
			};
		} catch (err) {
			return fail(500, {
				success: false,
				message: 'Could not check translations.',
				error: describeError(err)
			});
		}
	}
} satisfies Actions;
