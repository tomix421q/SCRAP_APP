<script lang="ts">
	import { deserialize } from '$app/forms';
	import ResultInfo, { type ResultInfoData } from '@/components/molecules/ResultInfo.svelte';
	import { Badge } from '@/components/ui/badge';
	import Button from '@/components/ui/button/button.svelte';
	import * as Dialog from '@/components/ui/dialog';
	import { operatorCardId } from '@/stores/stores';
	import { ChevronDown, History, RefreshCw } from '@lucide/svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { Separator } from '@/components/ui/separator';
	import { scrapRecordTypeBadgeVariant } from '../../scrapRecords/columns';
	import {
		operatorHistoryLimit,
		type OperatorHistory,
		type OperatorHistoryMode,
		type OperatorHistoryRecord
	} from './utils/history';
	import { useI18n } from '$lib/i18n/i18n.svelte';

	const i18n = useI18n();

	const modeLabels: Record<OperatorHistoryMode, string> = {
		Scrap: 'Scrap',
		Rebuild: 'Re-build',
		'Quantity scrap': 'Quantity'
	};

	let isOpen = $state(false);
	let isLoading = $state(false);
	let history = $state<OperatorHistory>();
	let loadError = $state<ResultInfoData>();
	/** Entries whose related rebuild records are expanded. */
	const expandedIds = new SvelteSet<number>();
	/** Increments per request so a late response cannot overwrite a newer one. */
	let requestId = 0;

	function isOperatorHistory(value: unknown): value is OperatorHistory {
		return (
			typeof value === 'object' &&
			value !== null &&
			'entries' in value &&
			Array.isArray(value.entries) &&
			'limitReached' in value
		);
	}

	async function openHistory() {
		const currentRequest = ++requestId;
		isOpen = true;
		isLoading = true;
		history = undefined;
		loadError = undefined;
		expandedIds.clear();

		try {
			const body = new FormData();
			body.set('operator', $operatorCardId);
			const response = await fetch('/scandmclabel?/history', {
				method: 'POST',
				headers: { 'x-sveltekit-action': 'true' },
				body
			});
			const result = deserialize(await response.text());
			if (currentRequest !== requestId) return;

			if (result.type === 'success' && isOperatorHistory(result.data)) {
				history = result.data;
			} else if (result.type === 'failure') {
				const data = result.data as Partial<ResultInfoData> | undefined;
				loadError = {
					success: false,
					message: data?.message ?? i18n.t('history.loadError'),
					error: data?.error
				};
			} else {
				loadError = { success: false, message: i18n.t('history.loadError') };
			}
		} catch {
			if (currentRequest !== requestId) return;
			loadError = {
				success: false,
				message: i18n.t('history.loadError'),
				error: i18n.t('history.checkConnection')
			};
		} finally {
			if (currentRequest === requestId) isLoading = false;
		}
	}

	function toggleRelated(id: number) {
		if (expandedIds.has(id)) expandedIds.delete(id);
		else expandedIds.add(id);
	}
</script>

{#snippet reasonLine(record: OperatorHistoryRecord)}
	{@const description = i18n.scrapCodeDescription(
		record.scrapCodeTranslations,
		record.scrapCodeDescription
	)}
	<div class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
		<span class="text-foreground">{record.partGroupName}</span>
		{#if record.scrapCode || description}
			<span class="min-w-0 break-words">
				{[record.scrapCode, description].filter(Boolean).join(' · ')}
			</span>
		{/if}
		{#if record.isOtherComponent}
			<Badge variant="outline" class="text-muted-foreground">{i18n.t('row.otherComponent')}</Badge>
		{/if}
		{#if record.replacementPartMaterial}
			<!-- Quantity scrap stores the scrapped part here, not an Other variant -->
			{#if record.mode === 'Quantity scrap'}
				<Badge variant="outline" class="text-muted-foreground">
					{i18n.t('history.part', { part: record.replacementPartMaterial })}
				</Badge>
			{:else}
				<Badge variant="default"
					>{i18n.t('history.otherVariantPart', { part: record.replacementPartMaterial })}</Badge
				>
			{/if}
		{/if}
	</div>
{/snippet}

<Button type="button" variant="outline" size="sm" onclick={openHistory} disabled={!$operatorCardId}>
	<History class="size-4" />{i18n.t('history.button')}
</Button>

<Dialog.Root bind:open={isOpen}>
	<Dialog.Content class="cardNormalize max-h-[90dvh] flex flex-col sm:max-w-3xl lg:max-w-4xl">
		<Dialog.Header>
			<Dialog.Title>{i18n.t('history.title')}</Dialog.Title>
			<Dialog.Description
				>{i18n.t('history.description', { cardId: $operatorCardId })}</Dialog.Description
			>
		</Dialog.Header>
		<Separator />

		<div class="min-h-24 overflow-y-auto -mx-2 px-2">
			{#if isLoading}
				<p class="flex items-center justify-center gap-2 py-8 text-muted-foreground">
					<RefreshCw class="size-5 animate-spin text-primary" />
					{i18n.t('history.loading')}
				</p>
			{:else if loadError}
				<ResultInfo data={loadError} />
			{:else if history && history.entries.length === 0}
				<p class="py-8 text-center text-muted-foreground">
					{i18n.t('history.empty')}
				</p>
			{:else if history}
				<ul class="divide-y divide-border">
					{#each history.entries as entry (entry.id)}
						<li class="flex flex-col gap-1 py-2">
							<div class="flex flex-wrap items-center gap-2">
								<span class="font-semibold tabular-nums">{entry.time}</span>
								<span class="font-mono font-semibold text-primary break-all">{entry.dmc}</span>
								<Badge variant={scrapRecordTypeBadgeVariant[entry.mode]}
									>{modeLabels[entry.mode]}</Badge
								>
								{#if entry.quantity !== 1}
									<span class="font-semibold tabular-nums"
										>{entry.quantity} {i18n.t('unit.pieces')}</span
									>
								{/if}
								<span
									class="ml-auto text-xs {entry.qadExported
										? 'text-chart-success'
										: 'text-muted-foreground'}"
								>
									{i18n.t('history.qad', {
										value: entry.qadExported ? i18n.t('history.yes') : i18n.t('history.no')
									})}
								</span>
							</div>
							{@render reasonLine(entry)}
							{#each entry.otherReasons as record (record.id)}
								{@render reasonLine(record)}
							{/each}
							{#if entry.related.length > 0}
								{@const isExpanded = expandedIds.has(entry.id)}
								<Button
									type="button"
									variant="ghost"
									size="sm"
									class="-ml-2 w-fit text-muted-foreground"
									aria-expanded={isExpanded}
									onclick={() => toggleRelated(entry.id)}
								>
									<ChevronDown
										class="size-4 transition-transform {isExpanded ? 'rotate-180' : ''}"
									/>
									{isExpanded
										? i18n.t('history.relatedHide')
										: i18n.t('history.relatedShow', { count: entry.related.length })}
								</Button>
								{#if isExpanded}
									<ul class="ml-2 flex flex-col gap-1 border-l-2 border-border pl-3">
										{#each entry.related as related (related.id)}
											<li>{@render reasonLine(related)}</li>
										{/each}
									</ul>
								{/if}
							{/if}
						</li>
					{/each}
				</ul>
				{#if history.limitReached}
					<p class="pt-2 text-center text-xs text-muted-foreground">
						{i18n.t('history.limit', { limit: operatorHistoryLimit })}
					</p>
				{/if}
			{/if}
		</div>

		<Dialog.Footer>
			<Dialog.Close>
				{#snippet child({ props })}
					<Button {...props} variant="outline">{i18n.t('history.close')}</Button>
				{/snippet}
			</Dialog.Close>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
