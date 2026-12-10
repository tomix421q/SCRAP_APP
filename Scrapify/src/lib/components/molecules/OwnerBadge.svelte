<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ChevronDown, Lock } from '@lucide/svelte';
	import * as Popover from '$lib/components/ui/popover/index.js';
	import { isEffectivelyLocked } from '@/utils/adminAccess';
	import { ownerNames, ownerSummary, type OwnedListItem } from '@/utils/ownershipLabels';

	/**
	 * Compact owner info for the corner of an edit card: "Owner: name" or "Owners: name +N", with a
	 * lock icon when locked. With `editor` it opens a popover holding the list of owners.
	 */
	let {
		item,
		editor
	}: {
		item: OwnedListItem;
		editor?: Snippet;
	} = $props();

	let locked = $derived(isEffectivelyLocked(item));
	let summary = $derived(ownerSummary(item));
	let text = $derived(
		summary ? `${item.owners.length > 1 ? 'Owners' : 'Owner'}: ${summary}` : 'No owner'
	);
	let title = $derived(locked ? `Locked by ${ownerNames(item)}` : ownerNames(item));
</script>

{#snippet content()}
	{#if locked}
		<Lock class="size-3.5 shrink-0" aria-label="Locked" />
	{/if}
	<span class="truncate">{text}</span>
{/snippet}

{#if editor}
	<Popover.Root>
		<Popover.Trigger
			type="button"
			class="flex max-w-64 items-center gap-1.5 rounded-md border border-border/40 px-2 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
			{title}
		>
			{@render content()}
			<ChevronDown class="size-3.5 shrink-0" />
		</Popover.Trigger>
		<Popover.Content align="end" class="w-auto p-3">
			{@render editor()}
		</Popover.Content>
	</Popover.Root>
{:else}
	<p class="flex max-w-64 items-center gap-1.5 px-2 py-1 text-xs text-muted-foreground" {title}>
		{@render content()}
	</p>
{/if}
