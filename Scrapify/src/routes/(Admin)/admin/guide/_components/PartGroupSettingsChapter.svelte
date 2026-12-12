<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import { guidePartGroupSettings } from '$lib/i18n/guide/partGroupSettings';
	import { guideCommon } from '$lib/i18n/guide/common';
	import type { GuideChapterProps } from '$lib/i18n/guide/guideLocale';
	import { prefersReducedMotion } from 'svelte/motion';
	import PartGroupFormFields from './PartGroupFormFields.svelte';
	import PartGroupExampleCard, { type Tile } from './PartGroupExampleCard.svelte';

	let { locale }: GuideChapterProps = $props();

	const PHASE_MS = 2600;
	const OTHER = 'other component';

	/** false: first state of the example, true: its final state. */
	let phase = $state(false);

	$effect(() => {
		if (prefersReducedMotion.current) return;
		const timer = setInterval(() => (phase = !phase), PHASE_MS);
		return () => clearInterval(timer);
	});

	const d = $derived(guidePartGroupSettings[locale]);

	interface Card {
		title: string;
		text: string;
		chips: [string, string];
		tiles: [Tile[], Tile[]];
	}

	const cards: Card[] = $derived([
		{
			title: 'Group name · Interface name',
			text: t(d, 'nameText'),
			chips: [t(d, 'chipAdminForm'), t(d, 'chipOperatorScreen')],
			tiles: [
				[{ label: 'Armrest assembly X540 FL/FR', kind: 'normal', tag: 'Group name' }],
				[{ label: 'Armrest', kind: 'main', tag: 'Interface name' }]
			]
		},
		{
			title: 'Hide in scrap mode',
			text: t(d, 'scrapText'),
			chips: ['Rebuild', 'Scrap'],
			tiles: [
				[
					{ label: 'Armrest', kind: 'normal' },
					{ label: 'Speaker grill', kind: 'normal' },
					{ label: 'Beltline', kind: 'normal' }
				],
				[
					{ label: 'Armrest', kind: 'normal' },
					{ label: 'Speaker grill', kind: 'hidden' },
					{ label: 'Beltline', kind: 'normal' }
				]
			]
		},
		{
			title: 'Hide in rebuild for: FR',
			text: `${t(d, 'sideText')} ${t(d, 'sideTextExtra')}`,
			chips: ['Rebuild · DMC …FL…', 'Rebuild · DMC …FR…'],
			tiles: [
				[
					{ label: 'Armrest', kind: 'normal' },
					{ label: 'Map pocket', kind: 'normal' },
					{ label: 'Beltline', kind: 'normal' }
				],
				[
					{ label: 'Armrest', kind: 'normal' },
					{ label: 'Map pocket', kind: 'hidden' },
					{ label: 'Beltline', kind: 'normal' }
				]
			]
		},
		{
			title: 'Cannot be reason',
			text: t(d, 'reasonText'),
			chips: [t(d, 'chipPicksMainReason'), t(d, 'chipSaved')],
			tiles: [
				[
					{ label: 'Armrest', kind: 'normal' },
					{ label: 'Clip', kind: 'noreason', tag: t(d, 'tagNotReason') }
				],
				[
					{ label: 'Armrest', kind: 'main', tag: 'main reason' },
					{ label: 'Clip', kind: 'other', tag: OTHER }
				]
			]
		},
		{
			title: 'Invisible',
			text: t(d, 'invisibleText'),
			chips: [t(d, 'chipOperatorScreen'), t(d, 'chipSavedPayload')],
			tiles: [
				[
					{ label: 'Armrest', kind: 'normal' },
					{ label: 'Beltline', kind: 'normal' },
					{ label: 'Foam', kind: 'hidden' }
				],
				[
					{ label: 'Armrest', kind: 'main', tag: 'main reason' },
					{ label: 'Beltline', kind: 'normal' },
					{ label: 'Foam', kind: 'other', tag: OTHER }
				]
			]
		},
		{
			title: 'Other component scrap code',
			text: t(d, 'ocCodeText'),
			chips: ['Main reason: Armrest', t(d, 'chipSaved')],
			tiles: [
				[
					{ label: 'Armrest', kind: 'main', tag: 'S12' },
					{ label: 'Beltline', kind: 'normal' },
					{ label: 'Clip', kind: 'normal' }
				],
				[
					{ label: 'Armrest', kind: 'main', tag: 'S12' },
					{ label: 'Beltline', kind: 'other', tag: 'OC-ARM' },
					{ label: 'Clip', kind: 'other', tag: 'OC-ARM' }
				]
			]
		}
	]);

	// With reduced motion each card shows its final state only.
	const phaseIndex = $derived(prefersReducedMotion.current || phase ? 1 : 0);
</script>

<p class="max-w-3xl text-muted-foreground">{t(d, 'intro')}</p>

<PartGroupFormFields {locale} />

<div class="mt-2 flex flex-col gap-1">
	<h3 class="text-xl font-semibold">{t(d, 'optionsTitle')}</h3>
	<p class="text-sm text-muted-foreground">{t(d, 'optionsText')}</p>
</div>

<div class="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(20rem,1fr))]">
	{#each cards as card (card.title)}
		<PartGroupExampleCard
			title={card.title}
			text={card.text}
			exampleLabel={t(guideCommon[locale], 'example')}
			chip={card.chips[phaseIndex]}
			tiles={card.tiles[phaseIndex]}
		/>
	{/each}
</div>

<p class="text-sm text-muted-foreground">{t(d, 'foot')}</p>
