<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { toast } from 'svelte-sonner';
	import { Lock, LockOpen, SquarePenIcon, Trash, UserPlus } from '@lucide/svelte';
	import Button from '@/components/ui/button/button.svelte';
	import {
		adminActionRoles,
		canClaim,
		canEditItem,
		canLock,
		canUnlock,
		type AdminAction,
		type ItemActor
	} from '@/utils/adminAccess';
	import { ownerNames, type OwnedListItem } from '@/utils/ownershipLabels';

	let {
		actor,
		item,
		manageAction,
		manage
	}: {
		/** The signed-in user; owner and lock buttons depend on it. */
		actor: ItemActor | null;
		item: OwnedListItem & { id: number };
		/** Action whose roles may edit the item at all; the lock rules only apply on top of that. */
		manageAction: AdminAction;
		/** The table's own edit and delete buttons, shown when the actor may edit the item. */
		manage: Snippet;
	} = $props();

	let canManage = $derived(actor !== null && adminActionRoles(manageAction).includes(actor.role));

	// True while an owner / lock request runs, so a double click cannot send it twice.
	let isOwnershipBusy = $state(false);

	const submitOwnership: SubmitFunction = () => {
		isOwnershipBusy = true;
		return async ({ result, update }) => {
			await update();
			isOwnershipBusy = false;
			if (result.type === 'success') toast.success(String(result.data?.message ?? 'Done'));
			else if (result.type === 'failure') toast.error(String(result.data?.error ?? 'Failed'));
		};
	};
</script>

<!-- Centered under the "Actions" header; up to three icon buttons plus the preview eye before them. -->
<div class="flex items-center justify-center gap-1">
	<!-- The lock icon shows the current state (closed = locked); the title says what a click does. -->
	{#snippet ownerBtn(action: string, title: string, Icon: Component, iconClass: string)}
		<form method="POST" action={`?/${action}`} use:enhance={submitOwnership}>
			<input type="hidden" name="id" value={item.id} />
			<Button
				type="submit"
				variant="ghost"
				size="icon"
				{title}
				aria-label={title}
				disabled={isOwnershipBusy}><Icon class="size-5! {iconClass}" /></Button
			>
		</form>
	{/snippet}
	{#if actor}
		{#if canClaim(actor, item)}
			{@render ownerBtn('claim', 'Claim', UserPlus, 'text-muted-foreground')}
		{/if}
		{#if canLock(actor, item)}
			{@render ownerBtn('lock', 'Unlocked: click to lock', LockOpen, 'text-muted-foreground')}
		{/if}
		{#if canUnlock(actor, item)}
			{@render ownerBtn('unlock', 'Locked: click to unlock', Lock, 'text-primary')}
		{/if}
	{/if}
	{#if !actor || !canManage}
		<!-- No edit rights: nothing to show. -->
	{:else if !canEditItem(actor, item)}
		<!-- Foreign locked item: visible but inert (no onclick, type=button); pointer events
		     stay on so the tooltip explains why. -->
		{@const lockedTitle = `Locked by ${ownerNames(item)}`}
		<Button
			variant="ghost"
			size="icon"
			title={lockedTitle}
			aria-disabled="true"
			class="opacity-50 cursor-not-allowed aria-disabled:pointer-events-auto hover:bg-transparent text-chart-warning hover:text-chart-warning"
			><SquarePenIcon class="size-5!" /></Button
		>
		<Button
			variant="ghost"
			size="icon"
			title={lockedTitle}
			aria-disabled="true"
			class="opacity-50 cursor-not-allowed aria-disabled:pointer-events-auto hover:bg-transparent"
			><Trash class="size-5! text-destructive" /></Button
		>
	{:else}
		{@render manage()}
	{/if}
</div>
