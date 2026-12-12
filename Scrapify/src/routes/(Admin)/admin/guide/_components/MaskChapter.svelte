<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import { guideMask } from '$lib/i18n/guide/mask';
	import type { GuideChapterProps } from '$lib/i18n/guide/guideLocale';
	import MaskExample from './MaskExample.svelte';

	let { locale }: GuideChapterProps = $props();

	type Key = keyof typeof guideMask.sk;

	const RULES: { code: string; text: Key }[] = [
		{ code: 'ABC-12345', text: 'rule1' },
		{ code: '*', text: 'rule2' },
		{ code: '{SIDE}', text: 'rule3' },
		{ code: 'QNT-SCRAP-540', text: 'rule4' }
	];

	const d = $derived(guideMask[locale]);
</script>

<p class="text-muted-foreground">{t(d, 'intro')}</p>

<div class="flex flex-wrap items-stretch gap-5">
	<ul class="flex min-w-0 flex-[1_1_22rem] flex-col gap-2.5" aria-label={t(d, 'rulesLabel')}>
		{#each RULES as rule (rule.text)}
			<li class="cardNormalize flex items-start gap-4 border border-border/40! px-4 py-3.5">
				<code class="w-32 shrink-0 font-mono text-sm font-semibold break-all text-chart-warning"
					>{rule.code}</code
				>
				<span class="text-sm leading-relaxed text-foreground/85">{t(d, rule.text)}</span>
			</li>
		{/each}
	</ul>
	<div class="flex min-w-0 flex-[1_1_28rem] flex-col">
		<MaskExample {locale} />
	</div>
</div>
