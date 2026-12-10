import prismaClient from '@/server/prisma';
import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { toFuzzyPattern } from '@/utils/serverHelp';
import type { Prisma } from '@prisma/client';

// Pomocná funkcia: rozdelí reťazec (napr. "j o j") na tokeny a spojí ich cez '%'
// Ak hľadáte "j o j", vygeneruje "j%o%j", čo v Prisma `contains` vytvorí LIKE '%j%o%j%'

export const load: PageServerLoad = async (event) => {
	const description = event.url.searchParams.get('description')?.trim() ?? '';
	const vProject = event.url.searchParams.get('vProject')?.trim() ?? '';
	const vHall = event.url.searchParams.get('vHall')?.trim() ?? '';
	const page = Number(event.url.searchParams.get('page') ?? '1');
	const limit = 100;
	const skip = (page - 1) * limit;

	const filters = {
		partNumber: event.url.searchParams.get('partNumber')?.trim(),
		vProject: vProject,
		vHall: vHall,
		description: description
	};

	const where: Prisma.vPartsWhereInput = {};

	if (filters.partNumber) {
		where.Material = {
			contains: toFuzzyPattern(filters.partNumber)
		};
	}
	if (filters.vProject) {
		where.Project = {
			contains: toFuzzyPattern(filters.vProject)
		};
	}
	if (filters.vHall) {
		where.Hall = {
			contains: toFuzzyPattern(filters.vHall)
		};
	}
	if (filters.description) {
		where.Description = {
			contains: toFuzzyPattern(filters.description)
		};
	}

	const wherePartGroup: Prisma.PartGroupWhereInput = {};

	try {
		const [allParts, allProcesses] = await Promise.all([
			prismaClient.vParts.findMany({
				where,
				skip,
				take: limit,
				orderBy: { Material: 'desc' }
			}),

			prismaClient.partGroup.findMany({ where: wherePartGroup })
		]);
		const partsCount = await prismaClient.vParts.count({ where });
		const totalPages = Math.ceil(partsCount / limit);

		const data = {
			parts: allParts,
			processes: allProcesses,

			totalPages,
			partsCount
		};

		return { data };
	} catch (err: any) {
		throw error(500, {
			message: `${err}`
		});
	}
};
