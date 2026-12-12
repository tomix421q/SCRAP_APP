<script lang="ts">
	import { resolve } from '$app/paths';
	import { t } from '$lib/utils/i18n';
	import { guideNewProject } from '$lib/i18n/guide/newProject';
	import type { GuideChapterId, GuideChapterProps } from '$lib/i18n/guide/guideLocale';

	let { locale }: GuideChapterProps = $props();

	type Key = keyof typeof guideNewProject.sk;

	interface Step {
		title: Key;
		text: Key;
		link: Key;
		href: '/admin/partgroups' | '/admin/label-part' | '/admin/operatorregister';
		/** Chapter of this guide that explains the step in detail (its anchor, without `#`). */
		chapter?: { label: Key; anchor: GuideChapterId };
	}

	const STEPS: Step[] = [
		{
			title: 'step1Title',
			text: 'step1Text',
			link: 'step1Link',
			href: '/admin/partgroups',
			chapter: { label: 'step1Ref', anchor: 'part-group-settings' }
		},
		{
			title: 'step2Title',
			text: 'step2Text',
			link: 'step2Link',
			href: '/admin/label-part',
			chapter: { label: 'step2Ref', anchor: 'mask' }
		},
		{ title: 'step3Title', text: 'step3Text', link: 'step3Link', href: '/admin/operatorregister' }
	];

	const d = $derived(guideNewProject[locale]);
</script>

<p class="text-muted-foreground">{t(d, 'intro')}</p>

<ol class="grid gap-4 md:grid-cols-3">
	{#each STEPS as step, i (step.title)}
		<li class="cardNormalize flex flex-col gap-3 border border-border/40! p-5">
			<div class="flex items-center gap-3">
				<span
					class="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
					aria-hidden="true">{i + 1}</span
				>
				<h3 class="text-lg font-semibold">{t(d, step.title)}</h3>
			</div>
			<p class="text-sm leading-relaxed text-foreground/85">{t(d, step.text)}</p>
			<div class="mt-auto flex flex-col items-start gap-2 pt-1">
				{#if step.chapter}
					<a
						href="#{step.chapter.anchor}"
						class="rounded-full border border-border/60! bg-background/60 px-3.5 py-2 text-xs font-medium transition-colors hover:bg-foreground/5"
						>{t(d, step.chapter.label)} →</a
					>
				{/if}
				<a href={resolve(step.href)} class="text-sm font-medium text-primary hover:underline"
					>{t(d, step.link)} →</a
				>
			</div>
		</li>
	{/each}
</ol>
