import { ClipboardList, House, Layers, ScanBarcode, type Icon } from '@lucide/svelte';

type NavUrl = {
	icon: typeof Icon;
	title: string;
	shortname: string;
	url: string;
	/** Small status label next to the title, e.g. while a page is in trial. */
	badge?: string;
};

export const navUrls: NavUrl[] = [
	{
		icon: House,
		title: 'Home',
		shortname: 'H',
		url: '/'
	},
	{
		icon: ScanBarcode,
		title: 'Assembly scan',
		shortname: 'Sc-Sc',
		url: '/scandmclabel'
	},
	{
		icon: ClipboardList,
		title: 'Scrap records',
		shortname: 'Records',
		url: '/scrapRecords'
	},
	{
		icon: Layers,
		title: 'CUN NOK',
		shortname: 'CUN',
		url: '/cun',
		// Shown while CUN NOK is in trial; delete it when signed off.
		badge: 'trial'
	}
	// {
	// 	icon: NewspaperIcon,
	// 	title: 'Record scrap',
	// 	shortname: 'Cr-Sc',
	// 	url: '/createScrap'
	// }
];
