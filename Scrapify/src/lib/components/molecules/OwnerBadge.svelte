<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ChevronDown, Lock } from '@lucide/svelte';
	import * as Popover from '$lib/components/ui/popover/index.js';

	/**
	 * Compact owner info for the corner of an edit card: "Owner: name" with a lock icon when locked.
	 * With `editor` (MODERATOR / ADMIN) it opens a popover holding the owner change controls.
	 */
	let {
		ownerName,
		isLocked,
		editor
	}: {
		ownerName: string | null;
		/** Stored lock flag; an item without an owner never shows as locked. */
		isLocked: boolean;
		editor?: Snippet;
	} = $props();

	let locked = $derived(isLocked && ownerName !== null);
	let text = $derived(ownerName ? `Owner: ${ownerName}` : 'No owner');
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
			class="flex max-w-56 items-center gap-1.5 rounded-md border border-border/40 px-2 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
			title="Change owner"
		>
			{@render content()}
			<ChevronDown class="size-3.5 shrink-0" />
		</Popover.Trigger>
		<Popover.Content align="end" class="w-auto p-3">
			{@render editor()}
		</Popover.Content>
	</Popover.Root>
{:else}
	<p
		class="flex max-w-56 items-center gap-1.5 px-2 py-1 text-xs text-muted-foreground"
		title={locked ? `Locked by ${ownerName}` : undefined}
	>
		{@render content()}
	</p>
{/if}
