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
	import skFlag from '$lib/assets/flags/sk.svg';
	import enFlag from '$lib/assets/flags/en.svg';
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

	// Round crop as in LanguageSwitcher; the SK emblem sits left of center, so its crop is shifted left.
	const FLAGS: Record<GuideLocale, { src: string; position: string }> = {
		sk: { src: skFlag, position: '30% center' },
		en: { src: enFlag, position: 'center' }
	};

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
				<!-- English in both guide languages, like the rest of the admin area. -->
				<span lang="en">Back to admin panel</span>
			</a>
			<!-- Same look as the Assembly scan LanguageSwitcher, but links: it never touches the `locale` cookie. -->
			<nav
				aria-label={t(common, 'languageLabel')}
				class="inline-flex shrink-0 gap-0.5 rounded-xl bg-muted/30 p-0.5"
			>
				{#each GUIDE_LOCALES as target (target)}
					{@const isActive = target === locale}
					<!-- Resolved path plus this page's query and hash, which the lint rule cannot follow. -->
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={resolve('/admin/guide') + languageSuffix(target)}
						hreflang={target}
						data-sveltekit-noscroll
						data-sveltekit-replacestate
						aria-current={isActive ? 'true' : undefined}
						aria-label={target.toUpperCase()}
						class="group flex size-8 items-center justify-center rounded-lg transition-colors {isActive
							? 'bg-primary/15 ring-1 ring-primary/40'
							: 'hover:bg-muted/40'}"
					>
						<img
							src={FLAGS[target].src}
							alt=""
							style:object-position={FLAGS[target].position}
							class="size-5 rounded-full object-cover transition-opacity {isActive
								? 'opacity-100'
								: 'opacity-60 group-hover:opacity-90'}"
						/>
					</a>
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
