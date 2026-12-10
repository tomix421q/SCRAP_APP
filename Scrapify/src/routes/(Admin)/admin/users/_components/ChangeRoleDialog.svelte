<script lang="ts">
	import * as AlertDialog from '$lib/components/ui/alert-dialog/index.js';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import ResultInfo, { type ResultInfoData } from '@/components/molecules/ResultInfo.svelte';
	import { enhance } from '$app/forms';
	import { buttonVariants } from '@/components/ui/button/button.svelte';
	import { UserCog } from '@lucide/svelte';
	import type { Role } from '@/utils/types';

	let {
		userId,
		userName,
		currentRole,
		roles,
		form,
		onclose
	}: {
		userId: string;
		userName: string;
		currentRole: string;
		/** Roles the signed-in user may set on this user, from the permission module. */
		roles: readonly Role[];
		form: ResultInfoData | null | undefined;
		onclose?: () => void;
	} = $props();

	let selected = $state('');
	let resetCombobox = $state(false);

	const dataBox = $derived(
		roles.map((role) => ({ id: role, name: role.charAt(0) + role.slice(1).toLowerCase() }))
	);
</script>

<AlertDialog.Root onOpenChange={(open) => !open && onclose?.()}>
	<AlertDialog.Trigger
		class={buttonVariants({ variant: 'ghost', size: 'icon' })}
		title="Change role"
		aria-label="Change role of {userName}"
	>
		<UserCog class="size-5! text-primary" />
	</AlertDialog.Trigger>

	<AlertDialog.Content class="bg-transparent border-none">
		<form
			action="?/changeUserRole"
			method="POST"
			class="formNormalize"
			use:enhance={() => {
				return async ({ update, result }) => {
					if (result?.type === 'success') resetCombobox = true;
					await update();
					resetCombobox = false;
				};
			}}
		>
			<AlertDialog.Header>
				<AlertDialog.Title>Change role</AlertDialog.Title>
				<AlertDialog.Description>
					<p class="mb-3">{userName} · {currentRole}</p>
					<div>
						<ResultInfo data={form} />
					</div>
					<Combobox {dataBox} bind:value={selected} reset={resetCombobox} id="userRole" />
					<input type="hidden" name="userRole" required value={selected} />
					<input type="hidden" name="userId" required value={userId} />
				</AlertDialog.Description>
			</AlertDialog.Header>

			<AlertDialog.Footer>
				<AlertDialog.Cancel type="button">Cancel</AlertDialog.Cancel>
				<AlertDialog.Action type="submit">Submit</AlertDialog.Action>
			</AlertDialog.Footer>
		</form>
	</AlertDialog.Content>
</AlertDialog.Root>
