<script lang="ts">
	import { deserialize } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import { Plus, X } from '@lucide/svelte';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import Button from '@/components/ui/button/button.svelte';
	import { isEffectivelyLocked } from '@/utils/adminAccess';
	import type { OwnedListItem, OwnerWithName } from '@/utils/ownershipLabels';

	/**
	 * Owners of an item in the owner popover of the edit form. With `canManage` each owner can be
	 * removed and a new one added. Every change posts on its own to `?/addOwner` / `?/removeOwner`
	 * (not with the main Save) as a plain request: it sits inside the edit form, where a nested
	 * <form> is not allowed.
	 */
	let {
		itemId,
		itemName,
		item,
		canManage,
		candidates,
		onsaved
	}: {
		itemId: number;
		/** Name of the item, for accessible labels. */
		itemName: string;
		item: OwnedListItem;
		canManage: boolean;
		/** Users that may become owners; the current owners are left out of the list. */
		candidates: { id: string; name: string; role: string }[];
		/** Owners after a saved change, for a copy of the item kept outside the reloaded list. */
		onsaved?: (owners: OwnerWithName[]) => void;
	} = $props();

	let picked = $state('');
	let isBusy = $state(false);
	// Owner whose removal waits for a second click; only while they are the last owner, whose
	// removal also unlocks the item.
	let pendingUserId = $state<string>();
	let confirmingUserId = $derived(item.owners.length === 1 ? pendingUserId : undefined);

	let roles = $derived(new Map(candidates.map((user) => [user.id, user.role])));
	let addable = $derived(
		candidates
			.filter((user) => !item.owners.some((owner) => owner.userId === user.id))
			.map((user) => ({ id: user.id, name: `${user.name} (${user.role})` }))
	);

	async function post(action: 'addOwner' | 'removeOwner', userId: string): Promise<boolean> {
		isBusy = true;
		try {
			const body = new FormData();
			body.set('id', String(itemId));
			body.set('userId', userId);
			const response = await fetch(`?/${action}`, {
				method: 'POST',
				body,
				headers: { 'x-sveltekit-action': 'true' }
			});
			const result = deserialize(await response.text());
			if (result.type === 'success') {
				toast.success(String(result.data?.message ?? 'Done'));
				await invalidateAll();
				return true;
			}
			toast.error(String((result.type === 'failure' && result.data?.error) || 'Failed'));
			return false;
		} catch {
			toast.error('Failed');
			return false;
		} finally {
			isBusy = false;
		}
	}

	async function add() {
		const user = candidates.find((candidate) => candidate.id === picked);
		if (!user || !(await post('addOwner', user.id))) return;
		picked = '';
		onsaved?.([...item.owners, { userId: user.id, user: { name: user.name } }]);
	}

	async function remove(userId: string) {
		if (item.owners.length === 1 && confirmingUserId !== userId) {
			pendingUserId = userId;
			return;
		}
		pendingUserId = undefined;
		const owners = item.owners.filter((owner) => owner.userId !== userId);
		if (await post('removeOwner', userId)) onsaved?.(owners);
	}
</script>

<section class="flex min-w-64 flex-col gap-2" aria-label={`Owners of ${itemName}`}>
	<h2 class="text-xs text-muted-foreground">Owners</h2>
	{#if item.owners.length === 0}
		<p class="text-sm text-muted-foreground">No owner</p>
	{:else}
		<ul class="flex flex-col">
			{#each item.owners as owner (owner.userId)}
				<li class="group flex items-center gap-2 py-1 text-sm">
					<span class="truncate">{owner.user.name}</span>
					<span class="text-xs text-muted-foreground">{roles.get(owner.userId) ?? ''}</span>
					{#if canManage}
						{#if confirmingUserId === owner.userId}
							<Button
								type="button"
								size="sm"
								variant="ghost"
								class="ml-auto h-7 px-2 text-xs text-destructive hover:text-destructive"
								disabled={isBusy}
								onclick={() => remove(owner.userId)}>Remove</Button
							>
						{:else}
							<Button
								type="button"
								size="icon"
								variant="ghost"
								class="ml-auto size-7 text-muted-foreground opacity-60 group-hover:opacity-100 hover:text-destructive"
								title="Remove owner"
								aria-label={`Remove ${owner.user.name} as owner of ${itemName}`}
								disabled={isBusy}
								onclick={() => remove(owner.userId)}><X class="size-4" /></Button
							>
						{/if}
					{/if}
				</li>
			{/each}
		</ul>
		{#if confirmingUserId}
			<p class="text-xs text-muted-foreground">
				{isEffectivelyLocked(item)
					? 'Last owner: removing them also unlocks it.'
					: 'Last owner: anyone can claim it afterwards.'}
			</p>
		{/if}
	{/if}
	{#if canManage}
		<div class="flex items-center gap-2 border-t border-border/40 pt-2">
			<Combobox
				dataBox={addable}
				value={picked}
				onchange={(id) => (picked = id)}
				id="addOwner"
				width="xs"
				firstText="Add owner"
				emptyText="Nobody else can own it"
			/>
			<Button
				type="button"
				size="icon"
				variant="ghost"
				class="text-primary"
				title="Add owner"
				aria-label={`Add owner of ${itemName}`}
				disabled={isBusy || picked === ''}
				onclick={add}><Plus /></Button
			>
		</div>
	{/if}
</section>
