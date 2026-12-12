<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import { guideQadIdentity } from '$lib/i18n/guide/qadIdentity';
	import type { GuideChapterProps } from '$lib/i18n/guide/guideLocale';

	let { locale }: GuideChapterProps = $props();

	const d = $derived(guideQadIdentity[locale]);

	const RULES = [
		{ title: 'rule1Title', text: 'rule1Text' },
		{ title: 'rule2Title', text: 'rule2Text' },
		{ title: 'rule3Title', text: 'rule3Text' }
	] as const;
</script>

<p class="max-w-3xl text-muted-foreground">{t(d, 'intro')}</p>

<ol
	class="cardNormalize flex flex-col items-stretch gap-3 border border-border/40! p-5 md:flex-row md:items-center md:p-7"
	aria-label={t(d, 'diagramLabel')}
>
	<li
		class="flex flex-1 flex-col gap-1 rounded-xl border border-border/40! bg-background p-4 text-center"
	>
		<span class="font-semibold">DMC</span>
		<span class="text-xs text-muted-foreground">{t(d, 'order')}</span>
	</li>
	<li class="hidden h-px w-8 shrink-0 bg-primary md:block" aria-hidden="true"></li>
	<li
		class="flex flex-1 flex-col gap-1 rounded-xl border border-[hsl(var(--chart-warning))]! bg-background p-4 text-center"
	>
		<span class="font-semibold text-chart-warning">QAD identity</span>
		<span class="text-xs text-muted-foreground">{t(d, 'key')}</span>
	</li>
	<li class="hidden h-px w-8 shrink-0 bg-primary md:block" aria-hidden="true"></li>
	<li
		class="flex flex-1 flex-col gap-1 rounded-xl border border-border/40! bg-background p-4 text-center"
	>
		<span class="font-semibold">WSW <span class="text-primary" aria-hidden="true">✓</span></span>
		<span class="text-xs text-muted-foreground">{t(d, 'part')}</span>
	</li>
</ol>

<div class="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
	{#each RULES as rule (rule.title)}
		<div class="cardNormalize flex flex-col gap-1.5 border border-border/40! p-4">
			<h3 class="font-semibold">{t(d, rule.title)}</h3>
			<p class="text-sm leading-relaxed text-foreground/85">{t(d, rule.text)}</p>
		</div>
	{/each}
</div>
