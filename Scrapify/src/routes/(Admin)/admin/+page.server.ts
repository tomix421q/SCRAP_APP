import prismaClient from '@/server/prisma';
import type { Actions, PageServerLoad } from './$types';
import { error, fail } from '@sveltejs/kit';
import type { Prisma } from '@prisma/client';
import { requireRole } from '@/utils/serverHelp';
import { adminActionRoles } from '@/utils/adminAccess';
import { ROLES } from '@/utils/types';
import { describeError } from '@/utils/describeError';
import { checkMissingScrapCodeTranslations } from '@/server/scrapCodeTranslations';
import { listPartGroupProjects } from '@/server/usedProjects';

/** Text matches names and description; card ids are compared only for a whole-number term. */
function buildLogSearchWhere(term: string): Prisma.ActivityLogsWhereInput {
	if (!term) return {};
	const or: Prisma.ActivityLogsWhereInput[] = [
		{ user: { name: { contains: term } } },
		{ operator: { fullName: { contains: term } } },
		{ description: { contains: term } }
	];
	if (/^\d+$/.test(term) && Number.isSafeInteger(Number(term)) && Number(term) <= 2147483647) {
		const cardId = Number(term);
		or.push({ user: { cardId } }, { operator: { cardId } });
	}
	return { OR: or };
}

export const load = (async (event) => {
	const requestedPage = Number(event.url.searchParams.get('page') ?? '1');
	const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
	const limit = 100;
	const skip = (page - 1) * limit;
	const logSearch = (event.url.searchParams.get('logq') ?? '').trim();
	const whereLogs = buildLogSearchWhere(logSearch);

	try {
		const [
			totalUsers,
			totalScrapCode,
			totalParts,
			totalOperators,
			totalPartGroups,
			totalLabels,
			totalLogs,
			filteredLogs,
			usersByRole,
			partGroupProjects
		] = await Promise.all([
			prismaClient.user.count(),
			prismaClient.vScrapCodes.count(),
			prismaClient.vParts.count(),
			prismaClient.operator.count(),
			prismaClient.partGroup.count(),
			prismaClient.labelGroup.count(),
			prismaClient.activityLogs.count(),
			logSearch
				? prismaClient.activityLogs.count({ where: whereLogs })
				: Promise.resolve(undefined),
			prismaClient.user.groupBy({ by: ['role'], _count: { _all: true } }),
			// Active = used by at least one part group (the company DB lists many more).
			listPartGroupProjects()
		]);
		const totalActiveProjects = partGroupProjects.length;

		// Every known role in hierarchy order, including roles nobody has yet.
		const roleCounts = ROLES.map((role) => ({
			role,
			count: usersByRole.find((group) => group.role === role)?._count._all ?? 0
		}));

		const matchingLogs = filteredLogs ?? totalLogs;
		const totalPagesLogs = Math.ceil(matchingLogs / limit);
		const getLogsPromise = prismaClient.activityLogs.findMany({
			where: whereLogs,
			skip: skip,
			take: limit,
			include: { user: true, operator: true },
			orderBy: {
				timestamp: 'desc'
			}
		});
		return {
			totalUsers,
			roleCounts,
			totalScrapCode,
			totalParts,
			totalOperators,
			totalPartGroups,
			totalLabels,
			totalActiveProjects,
			getLogsPromise,
			totalLogs,
			matchingLogs,
			logSearch,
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
		const access = await requireRole(event, adminActionRoles('checkScrapCodeTranslations'));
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
