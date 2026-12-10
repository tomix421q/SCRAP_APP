<script lang="ts">
	import { deserialize } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import { UserCheck } from '@lucide/svelte';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import Button from '@/components/ui/button/button.svelte';
	import Label from '@/components/ui/label/label.svelte';

	/**
	 * "Owner" row of the edit form for MODERATOR and ADMIN. It posts on its own to `?/changeOwner`
	 * (not with the main Save) and is a plain request on purpose: it sits inside the edit form,
	 * where a nested <form> is not allowed.
	 */
	let {
		itemId,
		itemName,
		ownerId,
		ownerName,
		isLocked,
		candidates
	}: {
		itemId: number;
		/** Name of the item, for the button's accessible label. */
		itemName: string;
		ownerId: string | null;
		/** Name of the current owner; shown when that user is not among the candidates (e.g. demoted). */
		ownerName: string | null;
		isLocked: boolean;
		candidates: { id: string; name: string; role: string }[];
	} = $props();

	// Owner set by this row; the item the form was opened with still carries the old one.
	let savedOwnerId = $state<string>();
	let picked = $state<string>();
	let isBusy = $state(false);

	let currentOwnerId = $derived(savedOwnerId ?? ownerId);
	let selected = $derived(picked ?? currentOwnerId ?? '');
	let canSubmit = $derived(!isBusy && selected !== '' && selected !== currentOwnerId);
	let items = $derived(
		candidates.map((user) => ({ id: user.id, name: `${user.name} (${user.role})` }))
	);

	// Shown while nothing is selected in the list, i.e. no owner or an owner who is not a candidate.
	let placeholder = $derived(
		savedOwnerId === undefined && ownerId && ownerName ? ownerName : 'No owner'
	);

	async function changeOwner() {
		isBusy = true;
		try {
			const body = new FormData();
			body.set('id', String(itemId));
			body.set('ownerId', selected);
			const response = await fetch('?/changeOwner', {
				method: 'POST',
				body,
				headers: { 'x-sveltekit-action': 'true' }
			});
			const result = deserialize(await response.text());
			if (result.type === 'success') {
				savedOwnerId = selected;
				toast.success(String(result.data?.message ?? 'Done'));
				await invalidateAll();
			} else if (result.type === 'failure') {
				toast.error(String(result.data?.error ?? 'Failed'));
			} else {
				toast.error('Failed');
			}
		} catch {
			toast.error('Failed');
		} finally {
			isBusy = false;
		}
	}
</script>

<article class="flex flex-col gap-2">
	<Label for="ownerId" class="text-xs text-muted-foreground">Change owner</Label>
	<div class="flex flex-col gap-1">
		<div class="flex items-center gap-2">
			<Combobox
				dataBox={items}
				value={selected}
				onchange={(id) => (picked = id)}
				id="ownerId"
				width="xs"
				firstText={placeholder}
			/>
			<Button
				type="button"
				size="icon"
				variant="ghost"
				title="Change owner"
				aria-label={`Change owner of ${itemName}`}
				class="text-primary"
				disabled={!canSubmit}
				onclick={changeOwner}><UserCheck /></Button
			>
		</div>
		{#if isLocked}
			<p class="text-xs text-muted-foreground">Lock stays on after the change</p>
		{/if}
	</div>
</article>
