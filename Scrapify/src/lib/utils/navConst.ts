import { ClipboardList, House, Layers, ScanBarcode } from '@lucide/svelte';

export const navUrls = [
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
		url: '/cun'
	}
	// {
	// 	icon: NewspaperIcon,
	// 	title: 'Record scrap',
	// 	shortname: 'Cr-Sc',
	// 	url: '/createScrap'
	// }
];
