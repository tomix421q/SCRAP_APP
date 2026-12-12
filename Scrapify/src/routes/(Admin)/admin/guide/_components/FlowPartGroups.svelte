<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import type { guideFlow } from '$lib/i18n/guide/flow';
	import FlowLine from './FlowLine.svelte';

	let { d }: { d: (typeof guideFlow)['sk'] } = $props();

	/** Illustrative part groups; names and counts are example data, not translated. */
	const GROUPS = [
		{ name: 'Armrest', pn: '3 part numbers', sc: '12 scrap codes' },
		{ name: 'Beltline', pn: '2 part numbers', sc: '8 scrap codes' },
		{ name: 'Speaker grill', pn: '1 part number', sc: '5 scrap codes' },
		{ name: 'Map pocket', pn: '2 part numbers', sc: '6 scrap codes' }
	];

	const IT_COLOR = 'color: hsl(var(--chart-warning))';
</script>

<div class="cardNormalize flex flex-col gap-4 border border-border/40! p-6">
	<div class="flex flex-col gap-1">
		<h3 class="text-base font-semibold">{t(d, 'pgFlowTitle')}</h3>
		<p class="text-sm leading-relaxed text-muted-foreground">{t(d, 'pgFlowText')}</p>
	</div>
	<div class="flex items-stretch gap-3 max-[800px]:flex-col">
		<div class="flex min-w-0 flex-1 basis-0 flex-col justify-center gap-3.5">
			{#each [{ name: 'Part numbers', src: 'vParts' }, { name: 'Scrap codes', src: 'vScrapCodes' }] as source (source.src)}
				<div
					class="flex flex-col gap-0.5 rounded-xl border border-border/40! bg-background px-4 py-3.5"
					style="border-color: hsl(var(--chart-warning) / 0.6)"
				>
					<span class="text-[15px] font-semibold">{source.name}</span>
					<span class="font-mono text-xs text-muted-foreground">{source.src}</span>
					<span class="text-[11px] font-semibold" style={IT_COLOR}>{t(d, 'roleIt')}</span>
				</div>
			{/each}
		</div>
		{@render lines()}
		<div class="flex min-w-0 flex-[1.2_1_0%] flex-col gap-2.5">
			{#each GROUPS as group (group.name)}
				<div
					class="flex flex-col gap-2 rounded-xl border-2 border-primary! bg-primary/10 px-3.5 py-3"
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
			{/each}
		</div>
		{@render lines()}
		<div
			class="flex min-w-0 flex-1 basis-0 flex-col justify-center gap-3 rounded-xl border-2 bg-background p-4"
			style="border-color: hsl(var(--chart-info))"
		>
			<div class="flex flex-col gap-0.5">
				<span class="text-[17px] font-semibold">Label</span>
				<span class="text-xs text-muted-foreground">{t(d, 'lblProduct')}</span>
			</div>
			<div class="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1.5">
				<span class="text-xs text-muted-foreground">{t(d, 'maskLbl')}</span>
				<code class="font-mono text-[15px] font-semibold" style={IT_COLOR}>ABC-*</code>
				<span class="text-xs text-muted-foreground">Part groups</span>
				<span class="text-[15px] font-semibold">{GROUPS.length}</span>
			</div>
			<span class="text-[13px] leading-relaxed text-foreground/85">{t(d, 'lblText')}</span>
		</div>
	</div>
</div>

{#snippet lines()}
	<div
		class="lines flex shrink-0 basis-14 flex-col justify-around max-[800px]:basis-auto max-[800px]:flex-row max-[800px]:justify-center"
		aria-hidden="true"
	>
		{#each GROUPS as group (group.name)}
			<FlowLine variant="pg" />
		{/each}
	</div>
{/snippet}

<style>
	@media (max-width: 800px) {
		.lines > :global(.flowline:not(:first-child)) {
			display: none;
		}
	}
</style>
