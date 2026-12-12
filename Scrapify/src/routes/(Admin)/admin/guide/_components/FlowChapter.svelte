<script lang="ts">
	import { resolve } from '$app/paths';
	import { t } from '$lib/utils/i18n';
	import { guideFlow } from '$lib/i18n/guide/flow';
	import type { GuideChapterProps } from '$lib/i18n/guide/guideLocale';
	import FlowDashboardPanel from './FlowDashboardPanel.svelte';
	import FlowLine from './FlowLine.svelte';
	import FlowOperatorPanel from './FlowOperatorPanel.svelte';
	import FlowPartGroups from './FlowPartGroups.svelte';
	import FlowOperatorSteps from './FlowOperatorSteps.svelte';
	import { guideCommon } from '$lib/i18n/guide/common';
	import FlowRecordPanel from './FlowRecordPanel.svelte';

	let { locale }: GuideChapterProps = $props();

	type Key = keyof typeof guideFlow.sk;
	type Role = 'it' | 'admin' | 'op' | 'auto';
	type BlockId = 'db' | 'pg' | 'label' | 'scan' | 'record' | 'qad';
	type Href =
		| '/admin/newpart'
		| '/admin/newscrapcode'
		| '/admin/partgroups'
		| '/admin/label-part'
		| '/admin/operatorregister'
		| '/scrapRecords';

	interface Block {
		id: BlockId;
		title: Key;
		sub: Key;
		text: Key;
		role: Role;
		/** Text of the role tag when it says more than the role's default label. */
		tag?: Key;
		/** Dashboard explanation, only for blocks that show up on the Setup screen. */
		zone?: Key;
		links: { label: Key; href: Href }[];
	}

	const BLOCKS: Block[] = [
		{
			id: 'db',
			title: 'dbTitle',
			sub: 'dbSub',
			text: 'dbText',
			role: 'it',
			tag: 'dbTag',
			zone: 'zoneDb',
			links: [
				{ label: 'dbLink', href: '/admin/newpart' },
				{ label: 'dbLink2', href: '/admin/newscrapcode' }
			]
		},
		{
			id: 'pg',
			title: 'pgTitle',
			sub: 'pgSub',
			text: 'pgText',
			role: 'admin',
			zone: 'zonePg',
			links: [{ label: 'pgLink', href: '/admin/partgroups' }]
		},
		{
			id: 'label',
			title: 'labelTitle',
			sub: 'labelSub',
			text: 'labelText',
			role: 'admin',
			zone: 'zoneLabel',
			links: [{ label: 'labelLink', href: '/admin/label-part' }]
		},
		{
			id: 'scan',
			title: 'scanTitle',
			sub: 'scanSub',
			text: 'scanText',
			role: 'admin',
			links: [{ label: 'scanLink', href: '/admin/operatorregister' }]
		},
		{
			id: 'record',
			title: 'recordTitle',
			sub: 'recordSub',
			text: 'recordText',
			role: 'op',
			links: [{ label: 'recordLink', href: '/scrapRecords' }]
		},
		{ id: 'qad', title: 'qadTitle', sub: 'qadSub', text: 'qadText', role: 'auto', links: [] }
	];

	const ROLES: Record<Role, { label: Key; color: string }> = {
		it: { label: 'roleIt', color: 'hsl(var(--chart-warning))' },
		admin: { label: 'roleAdmin', color: 'hsl(var(--primary))' },
		op: { label: 'roleOp', color: 'hsl(var(--chart-info))' },
		auto: { label: 'roleAuto', color: 'hsl(var(--muted-foreground))' }
	};

	const d = $derived(guideFlow[locale]);
	let selectedId = $state<BlockId>('pg');
	const selected = $derived(BLOCKS.find((block) => block.id === selectedId) ?? BLOCKS[0]);
</script>

<p class="text-muted-foreground">{t(d, 'flowIntro')}</p>

<div
	class="cardNormalize flex items-stretch border border-border/40! px-6 py-7 max-[900px]:flex-col"
>
	{#each BLOCKS as block, i (block.id)}
		{@const on = block.id === selectedId}
		<div
			class="flex min-w-0 items-stretch max-[900px]:flex-col {i > 0
				? 'flex-[1_1_36px]'
				: 'flex-1 basis-0'}"
		>
			{#if i > 0}
				<FlowLine />
			{/if}
			<button
				type="button"
				aria-pressed={on}
				onclick={() => (selectedId = block.id)}
				class="flex min-h-30 min-w-0 flex-1 basis-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-3 text-center transition-all {on
					? 'border-primary! bg-primary/15 ring-4 ring-primary/15'
					: 'border-border/40! bg-background hover:bg-foreground/5'}"
			>
				<span class="text-[15px] font-semibold">{t(d, block.title)}</span>
				<span class="font-mono text-xs text-muted-foreground">{t(d, block.sub)}</span>
				<span class="text-[11px] font-semibold" style="color: {ROLES[block.role].color}"
					>{t(d, block.tag ?? ROLES[block.role].label)}</span
				>
			</button>
		</div>
	{/each}
</div>

<div class="cardNormalize flex min-h-18 items-start gap-5 border border-border/40! px-6 py-5">
	<div class="flex min-w-0 flex-1 flex-col gap-1.5">
		<h3 class="text-base font-semibold">{t(d, selected.title)}</h3>
		<p class="text-[15px] leading-relaxed text-foreground/85">{t(d, selected.text)}</p>
		{#if selected.zone}
			<p class="text-sm leading-relaxed text-muted-foreground">{t(d, selected.zone)}</p>
		{/if}
	</div>
	{#if selected.links.length > 0}
		<div class="flex shrink-0 flex-col items-end gap-1 pt-0.5">
			{#each selected.links as link (link.href)}
				<a
					href={resolve(link.href)}
					class="text-sm font-medium whitespace-nowrap text-primary hover:underline"
					>{t(d, link.label)} →</a
				>
			{/each}
		</div>
	{/if}
</div>

{#if selectedId === 'db' || selectedId === 'pg' || selectedId === 'label'}
	<FlowDashboardPanel {d} zone={selectedId} />
{:else if selectedId === 'scan'}
	<FlowOperatorPanel {d} />
{:else if selectedId === 'record'}
	<FlowRecordPanel {d} />
{/if}

<!-- Setup (engineer) and recording (operator), joined through the label's DMC mask. -->
<div class="flex flex-col">
	<FlowPartGroups {d} />
	<!-- Sits under the Label block: the label column is about the right 30% of the diagram. -->
	<div
		class="flex flex-col items-center gap-1 py-1 text-center min-[800px]:w-[30%] min-[800px]:self-end min-[800px]:pr-6"
	>
		<FlowLine variant="down" />
		<span class="font-mono text-xs text-muted-foreground">{t(d, 'maskLink')}</span>
		<FlowLine variant="down" />
	</div>
	<FlowOperatorSteps {d} exampleLabel={t(guideCommon[locale], 'example')} />
</div>
