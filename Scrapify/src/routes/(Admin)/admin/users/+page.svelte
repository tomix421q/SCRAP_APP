<script lang="ts">
	import ToNavigateBtn from '@/components/atoms/ToNavigateBtn.svelte';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import ResultInfo from '@/components/molecules/ResultInfo.svelte';
	import DeleteBtn from '@/components/molecules/DeleteBtn.svelte';
	import Input from '@/components/ui/input/input.svelte';
	import { Badge, type BadgeVariant } from '@/components/ui/badge';
	import * as Table from '@/components/ui/table';
	import { ChevronRight, Check } from '@lucide/svelte';
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { ROLES, type Role } from '@/utils/types';
	import { dateTimmeUTCformatter } from '@/utils/index';
	import {
		assignableRoles,
		canDeleteUser,
		canEditUser,
		permissionsOverview
	} from '@/utils/adminAccess';
	import type { PageProps } from './$types';
	import ChangeRoleDialog from './_components/ChangeRoleDialog.svelte';
	import EditUserDialog from './_components/EditUserDialog.svelte';
	import { filterUsers } from './_components/userSearch';

	let { form, data }: PageProps = $props();
	let { allUsers } = $derived(data);
	const actorRole = $derived(data.role as Role);

	const ALL_ROLES = 'ALL';
	const roleFilterBox = [
		{ id: ALL_ROLES, name: 'All roles' },
		...ROLES.map((role) => ({ id: role, name: role.charAt(0) + role.slice(1).toLowerCase() }))
	];
	const overview = permissionsOverview();

	let query = $state(page.url.searchParams.get('q') ?? '');
	let roleFilter = $state(page.url.searchParams.get('role') ?? ALL_ROLES);
	// Writable derived: follows each new action result, and closing the dialog clears it.
	let dialogForm = $derived(form);

	const visible = $derived(
		filterUsers(allUsers, query, roleFilter === ALL_ROLES ? '' : roleFilter)
	);

	const roleVariant = (role: string): BadgeVariant => {
		switch (role) {
			case 'ADMIN':
				return 'default';
			case 'MODERATOR':
				return 'chart-2';
			case 'ENGINEER':
				return 'secondary';
			default:
				return 'outline';
		}
	};

	// Shallow URL update: keeps the filters shareable without re-running load functions per keystroke.
	function syncUrl() {
		const url = new URL(page.url);
		if (query.trim()) url.searchParams.set('q', query);
		else url.searchParams.delete('q');
		if (roleFilter !== ALL_ROLES) url.searchParams.set('role', roleFilter);
		else url.searchParams.delete('role');
		replaceState(url, page.state);
	}

	function onSearchInput(event: Event) {
		query = (event.currentTarget as HTMLInputElement).value;
		syncUrl();
	}

	const rolesFor = (targetRole: string) => assignableRoles(actorRole, targetRole as Role);
	const mayEdit = (targetRole: string) => canEditUser(actorRole, targetRole as Role);
	const mayDelete = (targetRole: string) => canDeleteUser(actorRole, targetRole as Role);
</script>

<ToNavigateBtn text="Back to admin panel" href="/admin" />
<div class="max-w-xl">
	<ResultInfo data={form} />
</div>
<main class="flex flex-col gap-6">
	<section class="cardNormalize p-4!">
		<details class="group">
			<summary
				class="flex cursor-pointer list-none items-center gap-2 text-sm font-medium [&::-webkit-details-marker]:hidden"
			>
				<ChevronRight
					class="size-5 text-muted-foreground transition-transform group-open:rotate-90"
				/>
				Role permissions
			</summary>
			<div class="mt-3">
				<Table.Root>
					<Table.Header>
						<Table.Row>
							<Table.Head>Action</Table.Head>
							{#each ROLES as role (role)}
								<Table.Head class="text-center">{role}</Table.Head>
							{/each}
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each overview as row (row.description)}
							<Table.Row>
								<Table.Cell>{row.description}</Table.Cell>
								{#each ROLES as role (role)}
									<Table.Cell class="text-center">
										{#if row.roles.includes(role)}
											<Check class="mx-auto size-4 text-primary" aria-label="Allowed" />
										{/if}
									</Table.Cell>
								{/each}
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>
		</details>
	</section>

	<section class="cardNormalize flex flex-col gap-3 p-4!">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<h1 class="flex items-baseline gap-2 text-xl font-semibold">
				Users
				<span class="text-sm font-normal text-muted-foreground tabular-nums">
					{visible.length === allUsers.length
						? allUsers.length
						: `${visible.length} / ${allUsers.length}`}
				</span>
			</h1>
			<div class="flex flex-col gap-2 sm:flex-row sm:items-center">
				<Input
					type="search"
					value={query}
					oninput={onSearchInput}
					placeholder="Search name, e-mail or card ID"
					aria-label="Search users"
					class="inputNormalize sm:w-80"
				/>
				<div class="sm:w-44 [&_[role=combobox]]:w-full!">
					<Combobox
						dataBox={roleFilterBox}
						bind:value={roleFilter}
						id="roleFilter"
						width="xs"
						searchPlaceholder="Search role ..."
						onchange={syncUrl}
					/>
				</div>
			</div>
		</div>

		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head class="w-1/4">Name</Table.Head>
					<Table.Head>E-mail</Table.Head>
					<Table.Head class="w-32">Card ID</Table.Head>
					<Table.Head class="w-32">Role</Table.Head>
					<Table.Head class="w-48">Registered</Table.Head>
					<Table.Head class="w-32"><span class="sr-only">Actions</span></Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each visible as user (user.id)}
					{@const changeRoles = rolesFor(user.role)}
					<Table.Row>
						<Table.Cell class="font-medium">{user.name}</Table.Cell>
						<Table.Cell class="break-all">{user.email}</Table.Cell>
						<Table.Cell class="tabular-nums">{user.cardId}</Table.Cell>
						<Table.Cell><Badge variant={roleVariant(user.role)}>{user.role}</Badge></Table.Cell>
						<Table.Cell class="text-xs text-muted-foreground">
							{dateTimmeUTCformatter(user.createdAt)}
						</Table.Cell>
						<Table.Cell>
							<div class="flex min-h-9 items-center justify-end gap-1">
								{#if mayEdit(user.role)}
									<EditUserDialog
										userId={user.id}
										userName={user.name}
										cardId={user.cardId}
										role={user.role}
										form={dialogForm}
										onclose={() => (dialogForm = null)}
									/>
								{/if}
								{#if changeRoles.length > 0}
									<ChangeRoleDialog
										userId={user.id}
										userName={user.name}
										currentRole={user.role}
										roles={changeRoles}
										form={dialogForm}
										onclose={() => (dialogForm = null)}
									/>
								{/if}
								{#if mayDelete(user.role)}
									<DeleteBtn id={user.id} actionRoute={'?/deleteUser'} />
								{/if}
							</div>
						</Table.Cell>
					</Table.Row>
				{:else}
					<Table.Row>
						<Table.Cell colspan={6} class="py-6 text-center text-muted-foreground">
							No users found
						</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	</section>
</main>
