<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import { guideMask } from '$lib/i18n/guide/mask';
	import { MASK_EXAMPLES } from '$lib/i18n/guide/maskExamples';
	import type { GuideChapterProps } from '$lib/i18n/guide/guideLocale';

	let { locale }: GuideChapterProps = $props();

	const d = $derived(guideMask[locale]);

	const TICK_MS = 1100;
	// Ticks to wait after the result appears before the next example starts.
	const HOLD_TICKS = 2;
	const REDUCED_STEP = 99;

	let index = $state(0);
	let step = $state(0);
	let reduced = $state(false);

	const example = $derived(MASK_EXAMPLES[index]);
	const done = $derived(step > example.rows.length);

	function pick(i: number) {
		index = i;
		step = reduced ? REDUCED_STEP : 0;
	}

	function tick() {
		if (step > MASK_EXAMPLES[index].rows.length + HOLD_TICKS) {
			index = (index + 1) % MASK_EXAMPLES.length;
			step = 0;
		} else {
			step += 1;
		}
	}

	$effect(() => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		reduced = reduce;
		if (reduce) {
			step = REDUCED_STEP;
			return;
		}
		const timer = setInterval(tick, TICK_MS);
		return () => clearInterval(timer);
	});
</script>

<div class="cardNormalize flex min-w-0 flex-col gap-4 border border-border/40! p-5">
	<div class="flex items-center justify-between">
		<span
			class="rounded-full border border-info/60! px-2.5 py-0.5 text-xs font-semibold tracking-wider text-info uppercase"
			>{t(d, 'exampleLabel')}</span
		>
		<div class="flex gap-1.5">
			{#each MASK_EXAMPLES.keys() as i (i)}
				<button
					type="button"
					class="size-2.5 cursor-pointer rounded-full transition-colors {i === index
						? 'bg-info'
						: 'bg-muted-foreground/40'}"
					aria-label="{t(d, 'exampleLabel')} {i + 1}"
					aria-current={i === index}
					onclick={() => pick(i)}
				></button>
			{/each}
		</div>
	</div>

	<div class="grid grid-cols-[4.5rem_1fr] items-center gap-y-2 font-mono text-xl font-semibold">
		<span class="font-sans text-sm font-normal text-muted-foreground">{t(d, 'maskLabel')}</span>
		<span class="text-warning">{example.mask}</span>
		<span class="font-sans text-sm font-normal text-muted-foreground">DMC</span>
		<span>{example.dmc}</span>
	</div>

	<div class="flex min-h-36 flex-col gap-2">
		{#each example.rows as row, i (`${index}-${i}`)}
			<div
				class="flex items-center gap-3 rounded-lg bg-background/60 px-3 py-2 transition-all duration-500 {i <
				step
					? 'translate-y-0 opacity-100'
					: 'translate-y-1.5 opacity-0'}"
			>
				<code class="w-20 shrink-0 font-mono text-sm text-warning">{row.mask}</code>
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
		role="status"
	>
		{t(d, example.ok ? 'resultOk' : 'resultFail')}
	</div>
</div>
