<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import GuideTag from './GuideTag.svelte';
	import type { guideFlow } from '$lib/i18n/guide/flow';
	import assemblyScan from '$lib/assets/guide/assembly-scan.png';
	import createScrapToolbar from '$lib/assets/guide/create-scrap-toolbar.png';

	let { d }: { d: (typeof guideFlow)['sk'] } = $props();

	const MODES = [
		{
			name: 'Re-Build',
			color: '--chart-warning',
			// Full class names, so Tailwind generates them; `!` beats the global border colour.
			accent: 'border-t-chart-warning!',
			what: 'rebuildWhat',
			text: 'rebuildText',
			saved: 'rebuildSaved'
		},
		{
			name: 'Scrap',
			color: '--destructive',
			accent: 'border-t-destructive!',
			what: 'scrapWhat',
			text: 'scrapText',
			saved: 'scrapSaved'
		},
		{
			name: 'Quantity scrap',
			color: '--chart-info',
			accent: 'border-t-chart-info!',
			what: 'qntWhat',
			text: 'qntText',
			saved: 'qntSaved'
		}
	] as const;
</script>

<div class="cardNormalize flex flex-col gap-5 border border-border/40! p-5">
	<div class="flex flex-col gap-1.5">
		<GuideTag label={t(d, 'chip')} />
		<h3 class="text-lg font-semibold">Assembly scan</h3>
		<p class="text-[15px] leading-relaxed text-foreground/85">{t(d, 'recIntro')}</p>
	</div>
	<img
		src={assemblyScan}
		alt={t(d, 'recAlt')}
		class="block h-auto w-full rounded-xl border border-border/40!"
	/>
	<div class="grid gap-4 md:grid-cols-3">
		{#each MODES as mode (mode.name)}
			<div
				class="flex flex-col gap-2 rounded-xl border border-t-[3px] border-border/40! bg-background/60 px-4.5 py-4 {mode.accent}"
			>
				<span
					class="self-start rounded-lg px-3 py-1 text-[13px] font-bold"
					style="background: hsl(var({mode.color}) / 0.18); color: hsl(var({mode.color}))"
					>{mode.name}</span
				>
				<span class="text-base font-semibold">{t(d, mode.what)}</span>
				<span class="text-sm leading-relaxed text-foreground/85">{t(d, mode.text)}</span>
				<div class="mt-auto flex flex-col gap-1.5 border-t border-border/40! pt-2.5">
					<span class="text-xs font-semibold tracking-wide text-muted-foreground uppercase"
						>{t(d, 'recSaved')}</span
					>
					<span class="text-sm leading-relaxed">{t(d, mode.saved)}</span>
				</div>
			</div>
		{/each}
	</div>
	<div
		class="flex flex-wrap items-center gap-5 rounded-xl border border-t-[3px] border-border/40! border-t-primary! bg-background/60 px-4.5 py-4"
	>
		<img
			src={createScrapToolbar}
			alt={t(d, 'finAlt')}
			class="block h-auto max-w-full min-w-0 flex-[0_1_360px] rounded-lg"
		/>
		<div class="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5">
			<span class="text-base font-semibold">{t(d, 'finTitle')}</span>
			<span class="text-sm leading-relaxed text-foreground/85">{t(d, 'finText')}</span>
		</div>
	</div>
</div>
