<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import type { guideFlow } from '$lib/i18n/guide/flow';
	import adminDashboard from '$lib/assets/guide/admin-dashboard.png';
	import GuideTag from './GuideTag.svelte';

	type DashboardZone = 'db' | 'pg' | 'label';

	let { d, zone }: { d: (typeof guideFlow)['sk']; zone: DashboardZone } = $props();

	interface Box {
		zone: DashboardZone;
		/** Position and size in percent of the cropped Setup card screenshot. */
		left: number;
		top: number;
		width: number;
		height: number;
	}

	const BUTTON = { width: 44.5, height: 9.6 };
	const TILE = { width: 21.5, height: 14.8 };
	const BUTTON_LEFT = 4.4;
	const TILE_LEFT = 51.2;
	const TILE_RIGHT_LEFT = 74.1;

	// Each zone frames its buttons and count tiles on the Setup card.
	const BOXES: Box[] = [
		{ zone: 'label', left: BUTTON_LEFT, top: 26.9, ...BUTTON },
		{ zone: 'label', left: TILE_RIGHT_LEFT, top: 43.8, ...TILE },
		{ zone: 'pg', left: BUTTON_LEFT, top: 40.3, ...BUTTON },
		{ zone: 'pg', left: TILE_LEFT, top: 43.8, ...TILE },
		{ zone: 'db', left: BUTTON_LEFT, top: 70, ...BUTTON },
		{ zone: 'db', left: BUTTON_LEFT, top: 83.5, ...BUTTON },
		{ zone: 'db', left: TILE_LEFT, top: 70, ...TILE },
		{ zone: 'db', left: TILE_RIGHT_LEFT, top: 70, ...TILE }
	];
</script>

<div class="cardNormalize flex flex-col gap-4 border border-border/40! p-5">
	<GuideTag label={t(d, 'chip')} />
	<div class="relative mx-auto w-full max-w-2xl">
		<img src={adminDashboard} alt={t(d, 'dashboardAlt')} class="block h-auto w-full rounded-xl" />
		{#each BOXES as box, i (i)}
			<span
				class="pointer-events-none absolute rounded-lg border-2 transition-opacity duration-300 {box.zone ===
				'db'
					? 'border-chart-warning! shadow-[0_0_0_4px_hsl(var(--chart-warning)/0.25)]'
					: 'border-primary! shadow-[0_0_0_4px_hsl(var(--primary)/0.25)]'} {box.zone === zone
					? 'opacity-100'
					: 'opacity-0'}"
				style:left="{box.left - 0.6}%"
				style:top="{box.top - 0.9}%"
				style:width="{box.width + 1.2}%"
				style:height="{box.height + 1.8}%"
				aria-hidden="true"
			></span>
		{/each}
	</div>
</div>
