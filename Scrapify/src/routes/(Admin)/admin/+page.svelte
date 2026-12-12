<script lang="ts">
	import Button from '@/components/ui/button/button.svelte';
	import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
	import Card from '@/components/ui/card/card.svelte';
	import type { PageProps } from './$types';
	import {
		BookOpenIcon,
		FolderKanban,
		Group,
		Hash,
		IdCard,
		Puzzle,
		QrCode,
		SearchIcon,
		Users
	} from '@lucide/svelte';
	import type { Component } from 'svelte';
	import { formatNumber } from '@/utils/index';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onDestroy } from 'svelte';
	import ScrapCodeTranslationsCheck from '@/components/molecules/ScrapCodeTranslationsCheck.svelte';
	import Logger, { type ActivityLogsWithRelations } from '@/components/organism/Logger.svelte';
	import { resolveAdminRedirect } from '@/utils/adminAccess';
	import { Input } from '@/components/ui/input';

	let { data }: PageProps = $props();
	let {
		totalUsers,
		roleCounts,
		totalScrapCode,
		totalParts,
		totalOperators,
		totalPartGroups,
		totalLabels,
		totalActiveProjects,
		totalLogs,
		matchingLogs,
		logSearch,
		totalPagesLogs
	} = $derived(data);
	const canOpenUsers = $derived(resolveAdminRedirect(data.role, '/admin/users') === null);

	const SEARCH_DEBOUNCE_MS = 300;
	let searchTimer: ReturnType<typeof setTimeout> | undefined;
	// Local text, not synced back from `data`: a slow load must not overwrite what the user keeps typing.
	let searchText = $state(page.url.searchParams.get('logq') ?? '');

	function onSearchInput() {
		const term = searchText.trim();
		clearTimeout(searchTimer);
		searchTimer = setTimeout(() => {
			const params = new URLSearchParams(page.url.searchParams);
			if (term) params.set('logq', term);
			else params.delete('logq');
			params.delete('page');
			const query = params.toString();
			goto(query ? `?${query}` : page.url.pathname, {
				keepFocus: true,
				noScroll: true,
				replaceState: true
			});
		}, SEARCH_DEBOUNCE_MS);
	}

	onDestroy(() => clearTimeout(searchTimer));

	// $inspect(data.totalUsers);
</script>

<main>
	<Card
		class="text-2xl mb-8 lg:text-6xl uppercase font-bold text-primary tracking-wide cardNormalize min-w-full bg-transparent"
	>
		<CardHeader class="flex flex-row items-center justify-between gap-4">
			<CardTitle>Admin Dashboard</CardTitle>
			<div class="flex items-center gap-3 text-base font-normal normal-case tracking-normal">
				<ScrapCodeTranslationsCheck />
				<Button
					href="/admin/guide"
					class="shadow-[0_0_16px_2px_hsl(var(--primary)/0.45)] motion-safe:animate-glow"
				>
					<BookOpenIcon class="size-4" />
					Guide
				</Button>
			</div>
		</CardHeader>
	</Card>

	<div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-6">
		<!-- Setup -->
		<Card class="cardNormalize min-w-full bg-transparent">
			<CardHeader>
				<CardTitle
					class="text-2xl font-bold tracking-widest bg-gradient-to-r from-chart-1 to-chart-3 bg-clip-text text-transparent"
					>Setup</CardTitle
				>
				<CardDescription>Part groups and labels you create and edit here</CardDescription>
			</CardHeader>

			<CardContent class="flex flex-col gap-4 text-3xl">
				<div class="grid grid-cols-2 gap-4">
					<div class="flex flex-col gap-4">
						<Button href="/admin/label-part" variant="default" size="lg">Label multi part</Button>
						<Button href="/admin/partgroups" variant="default" size="lg">Parts group</Button>
					</div>
					<div class="grid grid-cols-2 content-start gap-2">
						<div class="col-span-2">
							{@render statTile(FolderKanban, 'Active projects', totalActiveProjects, undefined)}
						</div>
						{@render statTile(Group, 'Groups', totalPartGroups, '/admin/partgroups')}
						{@render statTile(QrCode, 'Labels', totalLabels, '/admin/label-part')}
					</div>
				</div>

				<div class="flex items-center gap-3">
					<h3 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						External DB · read-only
					</h3>
					<span class="h-px flex-1 bg-border" aria-hidden="true"></span>
				</div>

				<div class="grid grid-cols-2 gap-4">
					<div class="flex flex-col gap-4">
						<Button href="/admin/newscrapcode" variant="secondary" size="lg">Scrap code</Button>
						<Button href="/admin/newpart" variant="secondary" size="lg">Part view</Button>
					</div>
					<div class="grid grid-cols-2 content-start gap-2">
						{@render statTile(Hash, 'Sc. codes', totalScrapCode, '/admin/newscrapcode', true)}
						{@render statTile(Puzzle, 'Parts', totalParts, '/admin/newpart', true)}
					</div>
				</div>
			</CardContent>
		</Card>

		<!-- User zone -->
		<Card class="cardNormalize min-w-full! bg-transparent">
			<CardHeader>
				<CardTitle
					class="text-2xl font-bold tracking-widest bg-gradient-to-r from-chart-1 to-chart-3 bg-clip-text text-transparent"
					>User zone</CardTitle
				>
				<CardDescription>Info about user roles and register operator card ID</CardDescription>
			</CardHeader>

			<CardContent class="grid grid-cols-2 gap-4 text-3xl">
				<div class="flex flex-col gap-4">
					{#if canOpenUsers}
						<Button size="lg" href="/admin/users">Users</Button>
					{/if}
					<Button size="lg" href="/admin/operatorregister">Register operator</Button>
				</div>
				<div class="grid grid-cols-2 content-start gap-2">
					{@render statTile(Users, 'Users', totalUsers, canOpenUsers ? '/admin/users' : undefined)}
					{@render statTile(IdCard, 'Operators', totalOperators, '/admin/operatorregister')}
					<div
						class="col-span-2 grid grid-cols-4 divide-x divide-border/40 rounded-lg border border-border/40! py-2"
						aria-label="Users by role"
					>
						{#each roleCounts as { role, count } (role)}
							<div class="flex flex-col items-center leading-tight">
								<span class="text-base font-semibold tabular-nums">{formatNumber(count)}</span>
								<span class="text-xs text-muted-foreground capitalize">{role.toLowerCase()}</span>
							</div>
						{/each}
					</div>
				</div>
			</CardContent>
		</Card>

		<!-- Log zone -->
		<Card class="cardNormalize lg:col-span-3 lg:min-w-4xl bg-transparent">
			<div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
				<CardHeader class="lg:w-xs">
					<CardTitle
						class="text-2xl font-bold tracking-widest bg-gradient-to-r from-chart-1 to-chart-3 bg-clip-text text-transparent"
					>
						Activity
					</CardTitle>

					<CardDescription>User activity logger</CardDescription>
				</CardHeader>
				<div class="flex flex-1 items-center justify-end gap-6 mr-8">
					<div class="relative w-full max-w-sm">
						<SearchIcon
							class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
						/>
						<Input
							type="search"
							class="inputNormalize w-full pl-9"
							placeholder="Name, card ID or description"
							aria-label="Search activity logs"
							bind:value={searchText}
							oninput={onSearchInput}
						/>
					</div>
					<article>
						<p class="lg:text-xl font-semibold text-muted flex flex-col text-center">
							<span>Total Logs</span>
							<span class="text-primary text-2xl tabular-nums">{matchingLogs}</span>
							{#if logSearch}
								<span class="text-sm font-normal text-muted-foreground tabular-nums">
									of {totalLogs}
								</span>
							{/if}
						</p>
					</article>
				</div>
			</div>

			<CardContent class="flex flex-col gap-4 ">
				{#await data.getLogsPromise}
					<span>Loading logs...</span>
				{:then logs}
					<Logger data={logs as ActivityLogsWithRelations[]} totalPages={totalPagesLogs} />
				{/await}
			</CardContent>
		</Card>
	</div>
</main>

{#snippet statTile(
	Icon: Component,
	label: string,
	value: number,
	href: string | undefined,
	isCompanyDb = false
)}
	<svelte:element
		this={href ? 'a' : 'div'}
		{href}
		title={isCompanyDb ? 'Company database' : undefined}
		class="flex items-center gap-3 rounded-lg border border-border/40! px-3 py-2.5 {href
			? 'transition-colors hover:bg-foreground/5'
			: ''}"
	>
		<span
			class="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"
		>
			<Icon class="size-4" />
		</span>
		<span class="flex min-w-0 flex-col leading-tight">
			<span class="text-base font-semibold tabular-nums">{formatNumber(value)}</span>
			<span class="truncate text-xs text-muted-foreground">{label}</span>
		</span>
	</svelte:element>
{/snippet}
