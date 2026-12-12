<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import type { Component } from 'svelte';
	import { ArrowLeftIcon } from '@lucide/svelte';
	import { t } from '$lib/utils/i18n';
	import { guideCommon } from '$lib/i18n/guide/common';
	import {
		GUIDE_LANG_PARAM,
		GUIDE_LOCALES,
		guideLocale,
		type GuideChapterProps,
		type GuideLocale
	} from '$lib/i18n/guide/guideLocale';
	import GuideChapter from './_components/GuideChapter.svelte';
	import FlowChapter from './_components/FlowChapter.svelte';
	import NewProjectChapter from './_components/NewProjectChapter.svelte';
	import MaskChapter from './_components/MaskChapter.svelte';
	import PartGroupSettingsChapter from './_components/PartGroupSettingsChapter.svelte';
	import QadIdentityChapter from './_components/QadIdentityChapter.svelte';

	interface Chapter {
		/** Stable anchor; forms link to `/admin/guide#<id>`. */
		id: string;
		title: keyof typeof guideCommon.sk;
		body: Component<GuideChapterProps>;
	}

	const CHAPTERS: Chapter[] = [
		{ id: 'flow', title: 'chapterFlow', body: FlowChapter },
		{ id: 'new-project', title: 'chapterNewProject', body: NewProjectChapter },
		{ id: 'mask', title: 'chapterMask', body: MaskChapter },
		{
			id: 'part-group-settings',
			title: 'chapterPartGroupSettings',
			body: PartGroupSettingsChapter
		},
		{ id: 'qad-identity', title: 'chapterQadIdentity', body: QadIdentityChapter }
	];

	const locale = $derived(guideLocale(page.url.searchParams.get(GUIDE_LANG_PARAM)));
	const common = $derived(guideCommon[locale]);
	// One chapter at a time, chosen by the URL hash, so `#mask` links open that chapter.
	const activeId = $derived(
		CHAPTERS.find(({ id }) => `#${id}` === page.url.hash)?.id ?? CHAPTERS[0].id
	);

	/** Query and hash of the same chapter in `target` language. Slovak is the default, so it drops the parameter. */
	function languageSuffix(target: GuideLocale): string {
		const query = target === 'sk' ? '' : `?${GUIDE_LANG_PARAM}=${target}`;
		return `${query}${page.url.hash}`;
	}

	let previousId: string | undefined;
	// After switching chapters further down the page, bring the new chapter's start into view.
	$effect(() => {
		const id = activeId;
		if (previousId !== undefined && previousId !== id) {
			const section = document.getElementById(id);
			if (section && section.getBoundingClientRect().top < 0) section.scrollIntoView();
		}
		previousId = id;
	});
</script>

<svelte:head>
	<title>Guide · Scrapify</title>
</svelte:head>

<main lang={locale} class="mx-auto flex w-full max-w-6xl flex-col gap-12 pb-20">
	<header class="flex flex-col gap-5">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<a
				href={resolve('/admin')}
				class="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
			>
				<ArrowLeftIcon class="size-4" />
				{t(common, 'back')}
			</a>
			<nav
				aria-label={t(common, 'languageLabel')}
				class="flex gap-1 rounded-full border border-border/40! bg-card p-1"
			>
				{#each GUIDE_LOCALES as target (target)}
					<!-- Resolved path plus this page's query and hash, which the lint rule cannot follow. -->
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={resolve('/admin/guide') + languageSuffix(target)}
						hreflang={target}
						data-sveltekit-noscroll
						data-sveltekit-replacestate
						aria-current={target === locale ? 'true' : undefined}
						class="min-w-12 rounded-full px-4 py-2 text-center text-sm font-semibold uppercase transition-colors {target ===
						locale
							? 'bg-primary text-primary-foreground'
							: 'text-muted-foreground hover:text-foreground'}">{target}</a
					>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/each}
			</nav>
		</div>

		<div class="flex flex-col gap-2">
			<h1 class="text-4xl font-bold tracking-tight lg:text-5xl">Guide</h1>
			<p class="text-lg text-muted-foreground">{t(common, 'subtitle')}</p>
		</div>

		<nav aria-label={t(common, 'chaptersLabel')} class="flex flex-wrap gap-2">
			{#each CHAPTERS as chapter, i (chapter.id)}
				{@const active = chapter.id === activeId}
				<a
					href="#{chapter.id}"
					aria-current={active ? 'true' : undefined}
					class="flex min-h-11 items-center rounded-full border px-4 text-sm transition-colors {active
						? 'border-primary! bg-primary/15 font-semibold'
						: 'border-border/40! bg-card hover:bg-foreground/5'}"
					>{i + 1} · {t(common, chapter.title)}</a
				>
			{/each}
		</nav>
	</header>

	{#each CHAPTERS as chapter, i (chapter.id)}
		{#if chapter.id === activeId}
			<GuideChapter id={chapter.id} number={i + 1} title={t(common, chapter.title)}>
				<chapter.body {locale} />
			</GuideChapter>
		{/if}
	{/each}
</main>
