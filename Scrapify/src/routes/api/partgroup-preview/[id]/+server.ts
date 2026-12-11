import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { readPartGroupPreview } from '@/server/partGroupPreview';

/** Read-only preview of a part group. Open like the Scrap records page: it returns only what the pages show. */
export const GET: RequestHandler = async ({ params }) => {
	const groupId = Number(params.id);
	if (!Number.isInteger(groupId) || groupId <= 0) throw error(404, 'Part group not found');

	const preview = await readPartGroupPreview(groupId);
	if (!preview) throw error(404, 'Part group not found');

	return json(preview, { headers: { 'Cache-Control': 'no-store' } });
};
