<script lang="ts">
	import * as AlertDialog from '$lib/components/ui/alert-dialog/index.js';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import ResultInfo, { type ResultInfoData } from '@/components/molecules/ResultInfo.svelte';
	import { enhance } from '$app/forms';
	import { buttonVariants } from '@/components/ui/button/button.svelte';
	import { LoaderCircle, UserCog } from '@lucide/svelte';
	import type { Role } from '@/utils/types';
	import { dialogSubmit } from './dialogSubmit';

	let {
		userId,
		userName,
		currentRole,
		roles
	}: {
		userId: string;
		userName: string;
		currentRole: string;
		/** Roles the signed-in user may set on this user, from the permission module. */
		roles: readonly Role[];
	} = $props();

	let open = $state(false);
	let selected = $state('');
	let isSubmitting = $state(false);
	let failure = $state<ResultInfoData | null>(null);

	const dataBox = $derived(
		roles.map((role) => ({ id: role, name: role.charAt(0) + role.slice(1).toLowerCase() }))
	);

	function onOpenChange(next: boolean) {
		if (!next) return;
		selected = '';
		failure = null;
	}

	const submit = dialogSubmit({
		pending: (isPending) => (isSubmitting = isPending),
		failed: (result) => (failure = result),
		succeeded: () => (open = false)
	});
</script>

<AlertDialog.Root bind:open {onOpenChange}>
	<AlertDialog.Trigger
		class={buttonVariants({ variant: 'ghost', size: 'icon' })}
		title="Change role"
		aria-label="Change role of {userName}"
	>
		<UserCog class="size-5! text-primary" />
	</AlertDialog.Trigger>

	<!-- Escape must not close the dialog mid-save, or an error would land in a closed dialog. -->
	<AlertDialog.Content
		class="bg-transparent border-none"
		escapeKeydownBehavior={isSubmitting ? 'ignore' : 'close'}
	>
		<form action="?/changeUserRole" method="POST" class="formNormalize" use:enhance={submit}>
			<AlertDialog.Header>
				<AlertDialog.Title>Change role</AlertDialog.Title>
				<AlertDialog.Description>
					<p class="mb-3">{userName} · {currentRole}</p>
					<div>
						<ResultInfo data={failure} />
					</div>
					<Combobox {dataBox} bind:value={selected} id="userRole" />
					<input type="hidden" name="userRole" required value={selected} />
					<input type="hidden" name="userId" required value={userId} />
				</AlertDialog.Description>
			</AlertDialog.Header>

			<AlertDialog.Footer>
				<AlertDialog.Cancel type="button" disabled={isSubmitting}>Cancel</AlertDialog.Cancel>
				<AlertDialog.Action type="submit" disabled={!selected || isSubmitting}>
					{#if isSubmitting}
						<LoaderCircle class="size-4 animate-spin" />Saving…
					{:else}
						Submit
					{/if}
				</AlertDialog.Action>
			</AlertDialog.Footer>
		</form>
	</AlertDialog.Content>
</AlertDialog.Root>
