<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import { guidePartGroupSettings } from '$lib/i18n/guide/partGroupSettings';
	import type { GuideChapterProps } from '$lib/i18n/guide/guideLocale';
	import formTop from '$lib/assets/guide/part-group-form-top.png';
	import formBottom from '$lib/assets/guide/part-group-form-bottom.png';

	let { locale }: GuideChapterProps = $props();

	type Key = keyof typeof guidePartGroupSettings.sk;

	/** Field names are the labels of the Part groups form, so they are not translated. */
	const FIELDS: { field: string; text: Key }[] = [
		{ field: 'vProject', text: 'field1' },
		{ field: 'vPart', text: 'field2' },
		{ field: 'vScrap', text: 'field3' },
		{ field: 'Group name · Interface name', text: 'field4' },
		{ field: 'Re-build / Scrap mode options', text: 'field5' },
		{ field: 'Photo', text: 'field6' },
		{ field: 'Qad identity', text: 'field7' }
	];

	const d = $derived(guidePartGroupSettings[locale]);
</script>

<div class="cardNormalize flex flex-wrap items-start gap-6 border border-border/40! p-5">
	<div class="flex min-w-0 flex-[1_1_20rem] flex-col gap-3">
		<span
			class="self-start rounded-full border border-primary! px-2.5 py-0.5 text-xs font-semibold tracking-wider text-primary uppercase"
			>{t(d, 'formChip')}</span
		>
		<img
			src={formTop}
			alt={t(d, 'formAlt1')}
			class="h-auto w-full rounded-xl border border-border/40!"
		/>
		<img
			src={formBottom}
			alt={t(d, 'formAlt2')}
			class="h-auto w-full rounded-xl border border-border/40!"
		/>
	</div>
	<ol class="flex min-w-0 flex-[1_1_18rem] flex-col gap-2.5">
		{#each FIELDS as item, i (item.field)}
			<li class="flex items-start gap-3.5 rounded-xl border border-border/40! bg-background p-3.5">
				<span
					class="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
					aria-hidden="true">{i + 1}</span
				>
				<div class="flex min-w-0 flex-col gap-1">
					<code class="font-mono text-sm font-semibold text-chart-warning">{item.field}</code>
					<span class="text-sm leading-relaxed text-foreground/85">{t(d, item.text)}</span>
				</div>
			</li>
		{/each}
	</ol>
</div>
