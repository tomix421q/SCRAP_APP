<script lang="ts">
	import { authClient } from '$lib/auth/auth-client';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import Button, { buttonVariants } from '../ui/button/button.svelte';
	import { afterNavigate, goto, invalidateAll } from '$app/navigation';
	import { User } from '@lucide/svelte';
	import type { LayoutData } from '../../../routes/$types';
	import Separator from '../ui/separator/separator.svelte';
	import { adminPanelHref } from '$lib/utils/adminAccess';

	/** `operatorCardId` is the card of the operator signed in on this device, used when no account is. */
	let { user, operatorCardId = null }: { user: LayoutData; operatorCardId?: string | null } =
		$props();
	const session = authClient.useSession();
	const userDb = $derived(user.user);
	const userName = $derived($session.data?.user.name ?? '');
	const userInitial = $derived(userName.trim().charAt(0).toUpperCase());
	const cardId = $derived(userDb?.cardId?.toString() ?? operatorCardId);

	let open = $state(false);

	async function handleLogout() {
		localStorage.removeItem('operatorId');
		authClient.signOut();
		goto('/', { replaceState: true });
		await invalidateAll();
	}

	const adminHref = $derived(adminPanelHref(userDb?.role ?? null));

	afterNavigate(() => {
		open = false;
	});

	// $inspect($session.data);
</script>

<DropdownMenu.Root bind:open>
	<DropdownMenu.Trigger
		class="{buttonVariants({ variant: 'ghost' })} h-11 gap-2.5 px-2 font-sans text-sm font-medium"
		aria-label="Account menu"
	>
		{#if $session.data?.user.email}
			<span class="hidden lg:block">{userName}</span>
			<span
				aria-hidden="true"
				class="flex size-7 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-chart-1"
				>{userInitial}</span
			>
		{:else}
			<User class="size-5" />
		{/if}
	</DropdownMenu.Trigger>
	<DropdownMenu.Content class="mt-1 w-64 font-sans" side="bottom" align="end">
		<DropdownMenu.Group class="flex flex-col gap-1">
			{#if $session.data?.user.email}
				<div class="flex flex-col gap-0.5 px-2 py-1.5">
					<span class="text-sm font-semibold">{userName}</span>
					{#if userDb?.role}
						<span class="text-xs text-muted-foreground capitalize">{userDb.role.toLowerCase()}</span
						>
					{/if}
				</div>
				<DropdownMenu.Separator />
				{@render cardIdRow()}
				<DropdownMenu.Item>
					{#snippet child({ props })}
						<a href="/user/profile" {...props}>Profile</a>
					{/snippet}
				</DropdownMenu.Item>
				<!-- <DropdownMenu.Item
					><a href="/userprofile/account" class="w-full">Account</a></DropdownMenu.Item
				>
				<DropdownMenu.Item
					><a href="/userprofile/favorite" class="w-full">Favorite</a></DropdownMenu.Item
				> -->

				{#if adminHref}
					<DropdownMenu.Item>
						{#snippet child({ props })}
							<a href={adminHref} {...props}
								>{adminHref === '/admin' ? 'Admin Panel' : 'Operator Register'}</a
							>
						{/snippet}
					</DropdownMenu.Item>
				{/if}

				<Separator />
				<DropdownMenu.Item>
					<Button variant="destructive" size="sm" onclick={handleLogout} class="w-full mt-1"
						>Logout</Button
					>
				</DropdownMenu.Item>
			{:else}
				{@render cardIdRow()}
				<div class="space-y-3 p-2">
					<Button variant="default" size="sm" href="/login" class="w-full ">Login</Button>
					<Button variant="link" size="sm" href="/register" class="w-full">Register</Button>
				</div>
			{/if}
		</DropdownMenu.Group>
	</DropdownMenu.Content>
</DropdownMenu.Root>

{#snippet cardIdRow()}
	{#if cardId}
		<div class="flex items-center justify-between px-2 py-1.5 text-sm">
			<span class="text-muted-foreground">Card ID</span>
			<span class="font-mono tabular-nums">{cardId}</span>
		</div>
	{/if}
{/snippet}
