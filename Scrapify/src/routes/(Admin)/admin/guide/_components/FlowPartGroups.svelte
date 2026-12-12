<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import type { guideFlow } from '$lib/i18n/guide/flow';
	import FlowBus from './FlowBus.svelte';

	let { d }: { d: (typeof guideFlow)['sk'] } = $props();

	/** Illustrative part groups; names and counts are example data, not translated. */
	const GROUPS = [
		{ name: 'Armrest', pn: '3 part numbers', sc: '12 scrap codes' },
		{ name: 'Beltline', pn: '2 part numbers', sc: '8 scrap codes' },
		{ name: 'Speaker grill', pn: '1 part number', sc: '5 scrap codes' },
		{ name: 'Map pocket', pn: '2 part numbers', sc: '6 scrap codes' }
	];
	const SOURCES = [
		{ name: 'Part numbers', src: 'vParts' },
		{ name: 'Scrap codes', src: 'vScrapCodes' }
	];

	/** Vertical centre (percent) of item `i` of `count` equal-height cells. */
	const centre = (i: number, count: number) => ((i + 0.5) / count) * 100;
	const sourceYs = SOURCES.map((_, i) => centre(i, SOURCES.length));
	const groupYs = GROUPS.map((_, i) => centre(i, GROUPS.length));
</script>

<div class="cardNormalize flex flex-col gap-4 border border-border/40! p-6">
	<div class="flex flex-col gap-1">
		<span class="text-[11px] font-semibold text-primary">{t(d, 'roleAdmin')}</span>
		<h3 class="text-base font-semibold">{t(d, 'pgFlowTitle')}</h3>
		<p class="text-sm leading-relaxed text-muted-foreground">{t(d, 'pgFlowText')}</p>
	</div>

	<!-- Equal-height cells per column, so the bus lines meet each block at its centre. -->
	<div class="flex flex-col items-stretch min-[800px]:flex-row">
		<div class="flex min-w-0 flex-1 basis-0 flex-col">
			{#each SOURCES as source (source.src)}
				<div class="flex flex-1 items-center py-1.5">
					<div
						class="flex w-full flex-col gap-0.5 rounded-xl border border-chart-warning/60! bg-background px-4 py-3.5"
					>
						<span class="text-[15px] font-semibold">{source.name}</span>
						<span class="font-mono text-xs text-muted-foreground"
							>{t(d, 'dbSub')} · {source.src}</span
						>
						<span class="text-[11px] font-semibold text-chart-warning">{t(d, 'dbTag')}</span>
					</div>
				</div>
			{/each}
		</div>

		<FlowBus from={sourceYs} to={groupYs} />

		<div class="flex min-w-0 flex-[1.2_1_0%] flex-col">
			{#each GROUPS as group (group.name)}
				<div class="flex flex-1 items-center py-1.5">
					<div
						class="flex w-full flex-col gap-2 rounded-xl border-2 border-primary! bg-primary/10 px-3.5 py-3"
					>
						<div class="flex items-baseline justify-between gap-2">
							<span class="text-[15px] font-semibold">{group.name}</span>
							<span class="text-[11px] text-muted-foreground">Part group</span>
						</div>
						<div class="flex flex-wrap gap-1.5">
							{#each [group.pn, group.sc] as chip (chip)}
								<span class="rounded-md bg-background px-2 py-0.5 text-xs">
									<span class="font-bold text-primary" aria-hidden="true">✓</span>
									{chip}
								</span>
							{/each}
						</div>
					</div>
				</div>
			{/each}
		</div>

		<FlowBus from={groupYs} to={[50]} />

		<div class="flex min-w-0 flex-1 basis-0 items-center py-1.5">
			<div
				class="flex w-full flex-col gap-3 rounded-xl border-2 border-chart-info! bg-background p-4"
			>
				<div class="flex flex-col gap-0.5">
					<span class="text-[17px] font-semibold">Label</span>
					<span class="text-xs text-muted-foreground">{t(d, 'lblProduct')}</span>
				</div>
				<div class="flex items-baseline gap-3">
					<span class="text-xs text-muted-foreground">{t(d, 'maskLbl')}</span>
					<code class="font-mono text-[15px] font-semibold text-chart-warning">ABC-*</code>
				</div>
				<div class="flex flex-wrap gap-1.5">
					{#each GROUPS as group (group.name)}
						<span class="rounded-md border border-primary/40! px-2 py-0.5 text-xs"
							>{group.name}</span
						>
					{/each}
				</div>
				<span class="text-[13px] leading-relaxed text-foreground/85">{t(d, 'lblText')}</span>
			</div>
		</div>
	</div>
</div>
