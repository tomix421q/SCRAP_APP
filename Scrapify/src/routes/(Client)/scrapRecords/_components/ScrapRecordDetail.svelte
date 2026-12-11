<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog/index';
	import { Badge } from '@/components/ui/badge';
	import Button from '@/components/ui/button/button.svelte';
	import PartGroupPreviewBody from '@/components/molecules/PartGroupPreviewBody.svelte';
	import { dateTimeLocalTimeDb } from '@/utils/index';
	import {
		isOtherVariant,
		scrapRecordColumns,
		scrapRecordType,
		scrapRecordTypeBadgeVariant,
		yesNo,
		type ScrapRecordColumnKey,
		type ScrapRecordRow
	} from '../columns';

	/** Read-only modal of a scrap record; open while `record` is set, closing clears it. */
	let {
		record = $bindable(null),
		operatorNames,
		onshowsave
	}: {
		record: ScrapRecordRow | null;
		operatorNames: Record<string, string>;
		/** Filters the table to every record saved together with this one. */
		onshowsave: (payloadRecId: string) => void;
	} = $props();

	const labels = new Map(scrapRecordColumns.map((column) => [column.key, column.label]));
	const label = (key: ScrapRecordColumnKey) => labels.get(key) ?? key;
	const empty = '—';

	function text(value: string | null | undefined) {
		return value?.trim() || empty;
	}

	function exportedText(row: ScrapRecordRow) {
		if (!row.QADExported) return 'No';
		return row.exportedAt ? `Yes · ${dateTimeLocalTimeDb(row.exportedAt)}` : 'Yes';
	}

	const rows = $derived.by(() => {
		if (!record) return [];
		const reason = [record.scrapCode, record.scrapCodeDescription].filter(Boolean).join(' · ');
		const operator = [record.createdBy, operatorNames[record.createdBy]]
			.filter(Boolean)
			.join(' · ');
		return [
			{ label: label('scrapCode'), value: text(reason) },
			{ label: label('otherComponent'), value: yesNo(record.isOtherComponent) },
			{ label: label('otherVariant'), value: yesNo(isOtherVariant(record)) },
			{ label: label('replacementPart'), value: text(record.replacementPartMaterial) },
			{ label: label('quantity'), value: String(record.quantity) },
			{ label: label('createdBy'), value: text(operator) },
			{ label: label('createdAt'), value: dateTimeLocalTimeDb(record.createdAt) },
			{ label: label('exported'), value: exportedText(record) }
		];
	});
	const type = $derived(record ? scrapRecordType(record) : null);
</script>

<Dialog.Root
	open={record !== null}
	onOpenChange={(open) => {
		if (!open) record = null;
	}}
>
	<Dialog.Content class="cardNormalize max-h-[92vh] overflow-y-auto sm:max-w-5xl">
		<Dialog.Title class="sr-only">Scrap record detail</Dialog.Title>
		<Dialog.Description class="sr-only">Read-only view of the scrap record.</Dialog.Description>
		{#if record && type}
			<dl class="grid grid-cols-[10rem_1fr] gap-x-4 gap-y-1.5 text-sm">
				<dt class="text-muted-foreground">{label('id')}</dt>
				<dd class="tabular-nums">{record.id}</dd>
				<dt class="text-muted-foreground">{label('dmc')}</dt>
				<dd class="min-w-0 break-words">{text(record.dmc)}</dd>
				<dt class="text-muted-foreground">{label('type')}</dt>
				<dd><Badge variant={scrapRecordTypeBadgeVariant[type]}>{type}</Badge></dd>
				{#each rows as row (row.label)}
					<dt class="text-muted-foreground">{row.label}</dt>
					<dd class="min-w-0 break-words">{row.value}</dd>
				{/each}
				<dt class="text-muted-foreground">{label('payloadRecId')}</dt>
				<dd class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
					<span class="break-all">{text(record.payloadRecId)}</span>
					{#if record.payloadRecId}
						{@const payloadRecId = record.payloadRecId}
						<Button
							type="button"
							variant="outline"
							size="sm"
							class="h-7"
							title="Show every record saved together with this one"
							onclick={() => onshowsave(payloadRecId)}>Show whole save</Button
						>
					{/if}
				</dd>
			</dl>
			<PartGroupPreviewBody id={record.partGroupId} />
		{/if}
		<Dialog.Footer>
			<Button type="button" variant="secondary" onclick={() => (record = null)}>Close</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
