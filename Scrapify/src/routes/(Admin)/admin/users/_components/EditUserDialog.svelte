<script lang="ts">
	import * as AlertDialog from '$lib/components/ui/alert-dialog/index.js';
	import ResultInfo, { type ResultInfoData } from '@/components/molecules/ResultInfo.svelte';
	import Input from '@/components/ui/input/input.svelte';
	import Label from '@/components/ui/label/label.svelte';
	import { enhance } from '$app/forms';
	import { buttonVariants } from '@/components/ui/button/button.svelte';
	import { Pencil } from '@lucide/svelte';

	/** Largest value of a SQL Server Int column (`User.cardId`). */
	const MAX_SQL_INT = 2147483647;

	let {
		userId,
		userName,
		cardId,
		role,
		form,
		onclose
	}: {
		userId: string;
		userName: string;
		cardId: number;
		role: string;
		form: ResultInfoData | null | undefined;
		onclose?: () => void;
	} = $props();
</script>

<AlertDialog.Root onOpenChange={(open) => !open && onclose?.()}>
	<AlertDialog.Trigger
		class={buttonVariants({ variant: 'ghost', size: 'icon' })}
		title="Edit user"
		aria-label="Edit {userName}"
	>
		<Pencil class="size-5! text-primary" />
	</AlertDialog.Trigger>

	<AlertDialog.Content class="bg-transparent border-none">
		<form action="?/editUser" method="POST" class="formNormalize" use:enhance>
			<AlertDialog.Header>
				<AlertDialog.Title>Edit user</AlertDialog.Title>
				<AlertDialog.Description>{userName} · {role}</AlertDialog.Description>
			</AlertDialog.Header>

			<ResultInfo data={form} />
			<div class="flex flex-col gap-3 text-left">
				<div class="flex flex-col gap-1.5">
					<Label for="editUserName-{userId}">Name</Label>
					<Input
						id="editUserName-{userId}"
						name="name"
						required
						value={userName}
						class="inputNormalize"
					/>
				</div>
				<div class="flex flex-col gap-1.5">
					<Label for="editUserCardId-{userId}">Card ID</Label>
					<Input
						id="editUserCardId-{userId}"
						name="cardId"
						type="number"
						min="1"
						max={MAX_SQL_INT}
						step="1"
						required
						value={cardId}
						aria-describedby="editUserCardIdWarning-{userId}"
						class="inputNormalize"
					/>
					<p id="editUserCardIdWarning-{userId}" class="text-xs text-muted-foreground">
						Scrap records this user has recorded so far are shown by the old card ID. After the
						change they will no longer show this user's name.
					</p>
				</div>
			</div>
			<input type="hidden" name="userId" required value={userId} />

			<AlertDialog.Footer>
				<AlertDialog.Cancel type="button">Cancel</AlertDialog.Cancel>
				<AlertDialog.Action type="submit">Save</AlertDialog.Action>
			</AlertDialog.Footer>
		</form>
	</AlertDialog.Content>
</AlertDialog.Root>
