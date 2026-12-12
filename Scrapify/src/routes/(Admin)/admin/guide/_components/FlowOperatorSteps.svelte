<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { t } from '$lib/utils/i18n';
	import type { guideFlow } from '$lib/i18n/guide/flow';
	import type { GuideChapterId } from '$lib/i18n/guide/guideLocale';
	import FlowLine from './FlowLine.svelte';
	import GuideTag from './GuideTag.svelte';
	import HelpTooltip from '@/components/atoms/HelpTooltip.svelte';
	import operatorLogin from '$lib/assets/guide/operator-login.png';

	let { d, exampleLabel }: { d: (typeof guideFlow)['sk']; exampleLabel: string } = $props();

	type Key = keyof typeof guideFlow.sk;
	type Mock = 'card' | 'dmc' | 'mode' | 'group' | 'create';

	interface Step {
		title: Key;
		text: Key;
		mock: Mock;
		chapter?: { label: Key; anchor: GuideChapterId };
	}

	const STEPS: Step[] = [
		{ title: 'opFlowStep1Title', text: 'opFlowStep1Text', mock: 'card' },
		{
			title: 'opFlowStep2Title',
			text: 'opFlowStep2Text',
			mock: 'dmc',
			chapter: { label: 'opFlowChapterMask', anchor: 'mask' }
		},
		{ title: 'opFlowStep3Title', text: 'opFlowStep3Text', mock: 'mode' },
		{
			title: 'opFlowStep4Title',
			text: 'opFlowStep4Text',
			mock: 'group',
			chapter: { label: 'opFlowChapterPg', anchor: 'part-group-settings' }
		},
		{ title: 'opFlowStep5Title', text: 'opFlowStep5Text', mock: 'create' }
	];

	const MODES = [
		{ name: 'Re-Build', tone: 'text-chart-warning border-chart-warning/60!' },
		{ name: 'Scrap', tone: 'text-destructive border-destructive/60!' },
		{ name: 'Quantity scrap', tone: 'text-chart-info border-chart-info/60!' }
	];

	const STEP_MS = 1800;
	let active = $state(0);

	$effect(() => {
		if (prefersReducedMotion.current) return;
		const timer = setInterval(() => (active = (active + 1) % STEPS.length), STEP_MS);
		return () => clearInterval(timer);
	});

	// With reduced motion no step is highlighted; all are shown alike.
	const highlighted = $derived(prefersReducedMotion.current ? -1 : active);
</script>

<div class="cardNormalize flex flex-col gap-4 border border-border/40! p-6">
	<div class="flex items-start justify-between gap-4">
		<div class="flex flex-col gap-1">
			<span class="text-[11px] font-semibold text-chart-info">{t(d, 'roleOp')}</span>
			<h3 class="text-base font-semibold">{t(d, 'opFlowTitle')}</h3>
			<p class="text-sm leading-relaxed text-muted-foreground">{t(d, 'opFlowText')}</p>
		</div>
		<GuideTag label={exampleLabel} />
	</div>

	<ol class="flex items-stretch max-[900px]:flex-col">
		{#each STEPS as step, i (step.title)}
			{@const on = i === highlighted}
			<li class="flex min-w-0 flex-1 items-stretch max-[900px]:flex-col">
				{#if i > 0}
					<FlowLine />
				{/if}
				<div
					class="flex min-w-0 flex-1 flex-col gap-2.5 rounded-xl border-2 p-3.5 transition-all duration-500 {on
						? 'border-primary! bg-primary/10 ring-4 ring-primary/15'
						: 'border-border/40! bg-background'}"
				>
					<div class="flex items-center gap-2">
						<span
							class="flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors {on
								? 'bg-primary text-primary-foreground'
								: 'bg-foreground/10'}"
							aria-hidden="true">{i + 1}</span
						>
						<span class="text-sm font-semibold">{t(d, step.title)}</span>
						{#if step.mock === 'card'}
							<HelpTooltip
								label={t(d, 'opFlowLoginHelp')}
								class="ml-auto"
								contentClass="max-w-md p-0"
							>
								<img
									src={operatorLogin}
									alt={t(d, 'opFlowLoginAlt')}
									class="block h-auto w-full rounded-md"
								/>
							</HelpTooltip>
						{/if}
					</div>
					<div class="flex min-h-14 flex-wrap items-center gap-1.5" aria-hidden="true">
						{@render mock(step.mock)}
					</div>
					<p class="text-xs leading-relaxed text-foreground/85">{t(d, step.text)}</p>
					{#if step.chapter}
						<a
							href="#{step.chapter.anchor}"
							class="mt-auto text-xs font-medium text-primary hover:underline"
							>{t(d, step.chapter.label)} →</a
						>
					{/if}
				</div>
			</li>
		{/each}
	</ol>

	<p class="self-end font-mono text-xs text-muted-foreground">{t(d, 'opFlowResult')}</p>
</div>

<!-- Simplified static drawings of the Assembly scan screen, never real controls. -->
{#snippet mock(kind: Mock)}
	{#if kind === 'card'}
		<span class="flex flex-col gap-0.5 text-xs">
			<span class="text-muted-foreground">{t(d, 'opFlowLoginField')}</span>
			<span class="border-b border-primary! pr-6 font-mono">123456</span>
		</span>
		<span class="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground"
			>{t(d, 'opFlowLoginButton')}</span
		>
	{:else if kind === 'dmc'}
		<span class="font-mono text-sm font-semibold text-chart-warning">ABC-12345</span>
		<span class="text-sm font-bold text-primary">✓</span>
		<span class="rounded-md border border-chart-info/60! px-1.5 py-0.5 font-mono text-xs"
			>ABC-*</span
		>
	{:else if kind === 'mode'}
		{#each MODES as mode (mode.name)}
			<span class="rounded-md border px-1.5 py-0.5 text-[11px] font-semibold {mode.tone}"
				>{mode.name}</span
			>
		{/each}
	{:else if kind === 'group'}
		<span class="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground"
			>Armrest</span
		>
		<span class="rounded-md bg-foreground/10 px-1.5 py-0.5 font-mono text-xs">S12</span>
	{:else}
		<span class="rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
			>{t(d, 'opFlowStep5Title')}</span
		>
	{/if}
{/snippet}
