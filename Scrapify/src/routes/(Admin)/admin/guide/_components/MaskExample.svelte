<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import { guideMask } from '$lib/i18n/guide/mask';
	import { MASK_EXAMPLES } from '$lib/i18n/guide/maskExamples';
	import type { GuideChapterProps } from '$lib/i18n/guide/guideLocale';
	import { prefersReducedMotion } from 'svelte/motion';
	import GuideTag from './GuideTag.svelte';

	let { locale }: GuideChapterProps = $props();

	const d = $derived(guideMask[locale]);

	const TICK_MS = 1100;
	// Ticks to wait after the result appears before the next example starts.
	const HOLD_TICKS = 2;

	let index = $state(0);
	let step = $state(0);
	/** Set once the user picks an example: it then stays on screen instead of cycling on. */
	let pinned = $state(false);

	const example = $derived(MASK_EXAMPLES[index]);
	// With reduced motion every row and the result are shown at once.
	const shownStep = $derived(prefersReducedMotion.current ? Infinity : step);
	const done = $derived(shownStep > example.rows.length);

	function pick(i: number) {
		index = i;
		step = 0;
		pinned = true;
	}

	function tick() {
		if (step <= MASK_EXAMPLES[index].rows.length + HOLD_TICKS) {
			step += 1;
		} else if (!pinned) {
			index = (index + 1) % MASK_EXAMPLES.length;
			step = 0;
		}
	}

	$effect(() => {
		if (prefersReducedMotion.current) return;
		const timer = setInterval(tick, TICK_MS);
		return () => clearInterval(timer);
	});
</script>

<div class="cardNormalize flex min-w-0 flex-col gap-4 border border-border/40! p-5">
	<div class="flex items-center justify-between">
		<GuideTag label={t(d, 'exampleLabel')} tone="info" />
		<div class="flex">
			{#each MASK_EXAMPLES.keys() as i (i)}
				<button
					type="button"
					class="group flex size-6 cursor-pointer items-center justify-center"
					aria-label="{t(d, 'exampleLabel')} {i + 1}"
					aria-current={i === index}
					onclick={() => pick(i)}
				>
					<span
						class="size-2.5 rounded-full transition-colors {i === index
							? 'bg-chart-info'
							: 'bg-muted-foreground/40 group-hover:bg-muted-foreground'}"
					></span>
				</button>
			{/each}
		</div>
	</div>

	<div class="grid grid-cols-[4.5rem_1fr] items-center gap-y-2 font-mono text-xl font-semibold">
		<span class="font-sans text-sm font-normal text-muted-foreground">{t(d, 'maskLabel')}</span>
		<span class="text-chart-warning">{example.mask}</span>
		<span class="font-sans text-sm font-normal text-muted-foreground">DMC</span>
		<span>{example.dmc}</span>
	</div>

	<div class="flex min-h-36 flex-col gap-2">
		{#each example.rows as row, i (`${index}-${i}`)}
			<div
				class="flex items-center gap-3 rounded-lg bg-background/60 px-3 py-2 transition-all duration-500 {i <
				shownStep
					? 'translate-y-0 opacity-100'
					: 'translate-y-1.5 opacity-0'}"
			>
				<code class="w-20 shrink-0 font-mono text-sm text-chart-warning">{row.mask}</code>
				<span class="text-muted-foreground" aria-hidden="true">→</span>
				<code class="w-24 shrink-0 font-mono text-sm">{row.dmc}</code>
				<span class="flex-1 text-sm text-muted-foreground">{t(d, row.note)}</span>
				<span
					class="w-5 text-center text-base font-bold"
					style:color={row.ok ? 'hsl(var(--chart-success))' : 'hsl(var(--destructive))'}
					aria-hidden="true">{row.ok ? '✓' : '✗'}</span
				>
			</div>
		{/each}
	</div>

	<div
		class="self-start rounded-full px-3.5 py-2 text-sm font-semibold transition-opacity duration-500 {done
			? 'opacity-100'
			: 'opacity-0'}"
		style:color={example.ok ? 'hsl(var(--chart-success))' : 'hsl(var(--destructive))'}
		style:background-color={example.ok
			? 'hsl(var(--chart-success) / 0.12)'
			: 'hsl(var(--destructive) / 0.12)'}
		aria-hidden={!done}
	>
		{t(d, example.ok ? 'resultOk' : 'resultFail')}
	</div>
</div>
