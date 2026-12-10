<script lang="ts">
	import { Check, Trash, X } from '@lucide/svelte';
	import { Button } from '../ui/button';
	import { enhance } from '$app/forms';
	import { currentConfirmDeleteId, isEditing } from '@/stores/stores';
	import { toast } from 'svelte-sonner';
	import type { Snippet } from 'svelte';
	import * as Popover from '../ui/popover';

	let {
		id,
		actionRoute,
		warning,
		blocked = false,
		scrollOnError = true
	}: {
		id: number | string;
		actionRoute: string;
		/** Shown while the delete waits for confirmation, e.g. what else gets deleted. */
		warning?: Snippet;
		/** Keeps the confirm button disabled; `warning` should say why. */
		blocked?: boolean;
		/** Scrolls up to the page's result message on a failed delete; off where errors are toasts. */
		scrollOnError?: boolean;
	} = $props();

	let isSubmitting = $state(false);
	let confirmZone = $state<HTMLElement | null>(null);

	const handleShowConfirm = (confirmId: number | string) => {
		currentConfirmDeleteId.set(confirmId);
	};
	const handleCancelConfirm = () => {
		currentConfirmDeleteId.set(undefined);
	};

	$effect(() => {
		if ($isEditing) handleCancelConfirm();
	});

	// $inspect(id, actionRoute);
</script>

<main class="flex gap-1 justify-end relative">
	<form
		action={actionRoute}
		method="POST"
		class="flex"
		use:enhance={() => {
			isSubmitting = true;
			return async ({ result, update }) => {
				// await new Promise((resolve) => setTimeout(resolve, 5000));
				await update();
				currentConfirmDeleteId.set(undefined);
				if (result.type === 'success') {
					toast.success(`Successful deleted id: ${id}`);
				} else if (scrollOnError) {
					window.scrollTo({ top: 0, behavior: 'smooth' });
				}
				isSubmitting = false;
			};
		}}
	>
		<!-- Confirm zone -->
		<div
			bind:this={confirmZone}
			class={$currentConfirmDeleteId === id ? 'flex items-center bg-black rounded-lg' : 'hidden'}
		>
			<!-- <p class="mr-1">Are you sure?</p> -->
			<Button
				type="submit"
				disabled={isSubmitting || blocked}
				variant="ghost"
				size="icon"
				title={blocked ? 'Cannot be deleted' : 'Delete'}
				><Check class="size-5! text-chart-success" /></Button
			>
			<Button type="button" variant="ghost" size="icon" onclick={handleCancelConfirm} title="Cancel"
				><X class="size-5! text-destructive" />
			</Button>
		</div>

		{#if warning}
			<!-- Portaled, so table cells with overflow hidden do not clip it. Clicks outside must not
			     close it: the confirm button itself sits outside the popover. -->
			<Popover.Root
				open={$currentConfirmDeleteId === id}
				onOpenChange={(open) => {
					if (!open) handleCancelConfirm();
				}}
			>
				<Popover.Content
					customAnchor={confirmZone}
					side="left"
					interactOutsideBehavior="ignore"
					trapFocus={false}
					onOpenAutoFocus={(event) => event.preventDefault()}
					class="w-80 p-3 text-sm bg-card border-border space-y-1"
				>
					{@render warning()}
				</Popover.Content>
			</Popover.Root>
		{/if}

		<!-- Trash click -->
		<input type="hidden" value={id} name="deleteId" required />
		<Button
			type="button"
			variant="ghost"
			size="icon"
			hidden={id === $currentConfirmDeleteId ? true : false}
			onclick={() => handleShowConfirm(id)}
			title="Delete"><Trash class="size-5! text-destructive" /></Button
		>
	</form>
</main>

<!-- FOR FUTURE -->
