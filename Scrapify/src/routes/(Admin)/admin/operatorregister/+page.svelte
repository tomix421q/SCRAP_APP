<script lang="ts">
	import ResultInfo from '@/components/molecules/ResultInfo.svelte';
	import Label from '@/components/ui/label/label.svelte';
	import Input from '@/components/ui/input/input.svelte';
	import { enhance } from '$app/forms';
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '@/components/ui/button/button.svelte';
	import type { PageProps } from './$types';
	import ToNavigateBtn from '@/components/atoms/ToNavigateBtn.svelte';
	import { dateTimmeUTCformatter } from '@/utils/index';
	import DeleteBtn from '@/components/molecules/DeleteBtn.svelte';
	import EditOperatorDialog from './_components/EditOperatorDialog.svelte';
	import { summarizeAllowedLabels } from './_components/allowedLabels';
	import { filterOperators, filterOperatorsByLabel } from './_components/operatorSearch';
	import type { AllowedLabel } from './_components/allowedLabels';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import { Badge } from '@/components/ui/badge';
	import * as Table from '@/components/ui/table';

	type FormDataType = {
		fullName: string;
		cardId: number | undefined;
	};

	let { form, data }: PageProps = $props();
	let isSubmitting = $state(false);

	let formData = $state<FormDataType>({
		fullName: '',
		cardId: undefined
	});

	const listPromise = $derived(Promise.all([data.allOperatorsPromise, data.labelGroupsPromise]));
	let query = $state(page.url.searchParams.get('q') ?? '');
	const ALL_MASKS = 'ALL';
	let maskFilter = $state(page.url.searchParams.get('mask') ?? ALL_MASKS);
	/** The selected mask id, or null for "All masks" and for a `?mask=` value that names no listed mask. */
	function selectedMaskId(labels: readonly AllowedLabel[]): number | null {
		const id = Number(maskFilter);
		return labels.some((label) => label.id === id) ? id : null;
	}

	function maskFilterBox(labels: readonly AllowedLabel[]) {
		return [
			{ id: ALL_MASKS, name: 'All masks' },
			...labels.map((label) => ({
				id: String(label.id),
				name: label.vProject ? `${label.code} (${label.vProject})` : label.code
			}))
		];
	}

	type ListedOperator = Awaited<PageProps['data']['allOperatorsPromise']>[number];

	function visibleOperators(operators: ListedOperator[], labels: readonly AllowedLabel[]) {
		return filterOperatorsByLabel(filterOperators(operators, query), selectedMaskId(labels));
	}

	// Shallow URL update: keeps the filters shareable without re-running load functions per keystroke.
	function syncUrl() {
		const url = new URL(page.url);
		if (query.trim()) url.searchParams.set('q', query);
		else url.searchParams.delete('q');
		if (maskFilter !== ALL_MASKS) url.searchParams.set('mask', maskFilter);
		else url.searchParams.delete('mask');
		replaceState(url, page.state);
	}

	function onSearchInput(event: Event) {
		query = (event.currentTarget as HTMLInputElement).value;
		syncUrl();
	}
</script>

<ToNavigateBtn href="/admin" text="Back To Admin Panel" />
<main class="flex flex-col gap-6">
	<section class="cardNormalize w-full max-w-3xl p-4!">
		<form
			action="?/createOperator"
			method="POST"
			class="flex flex-col gap-3"
			use:enhance={() => {
				isSubmitting = true;
				return async ({ update }) => {
					await update();
					isSubmitting = false;
					formData = { cardId: undefined, fullName: '' };
				};
			}}
		>
			<h1 class="text-xl font-semibold">Register operator</h1>
			<ResultInfo data={form} />
			<div class="flex flex-col gap-3 sm:flex-row sm:items-end">
				<div class="flex flex-1 flex-col gap-1.5">
					<Label for="fullName">Name</Label>
					<Input
						type="text"
						name="fullName"
						bind:value={formData.fullName}
						placeholder="Full name"
						class="inputNormalize"
						id="fullName"
						required
					/>
				</div>
				<div class="flex flex-col gap-1.5 sm:w-48">
					<Label for="cardId">Card ID</Label>
					<Input
						type="number"
						name="cardId"
						bind:value={formData.cardId}
						placeholder="Card number"
						class="inputNormalize"
						id="cardId"
						required
					/>
				</div>
				<Button type="submit" disabled={isSubmitting}>
					{#if isSubmitting}
						<span>Submitting...</span>
					{:else}
						<span>Create new operator</span>
					{/if}
				</Button>
			</div>
		</form>
	</section>

	<section class="cardNormalize flex flex-col gap-3 p-4!">
		{#await listPromise}
			<span class="text-muted-foreground">Loading...</span>
		{:then [operatorList, labelGroups]}
			{@const visible = visibleOperators(operatorList, labelGroups)}
			<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<h2 class="flex items-baseline gap-2 text-xl font-semibold">
					Operators
					<span class="text-sm font-normal text-muted-foreground tabular-nums">
						{visible.length === operatorList.length
							? operatorList.length
							: `${visible.length} / ${operatorList.length}`}
					</span>
				</h2>
				<div class="flex items-center gap-1">
					<Input
						type="search"
						value={query}
						oninput={onSearchInput}
						placeholder="Name, card ID or creator"
						aria-label="Search operators"
						class="inputNormalize h-8 w-60 text-xs!"
					/>
					<Combobox
						dataBox={maskFilterBox(labelGroups)}
						bind:value={maskFilter}
						id="maskFilter"
						width="xs"
						searchPlaceholder="Search mask ..."
						onchange={syncUrl}
						triggerClass="w-64! min-h-8! h-8! py-0! text-xs! bg-transparent border border-border/40! hover:bg-foreground/5 shadow-none"
					/>
				</div>
			</div>

			<div>
				<Table.Root>
					<Table.Header>
						<Table.Row>
							<Table.Head class="w-1/4">Name</Table.Head>
							<Table.Head class="w-32">Card ID</Table.Head>
							<Table.Head>Allowed labels</Table.Head>
							<Table.Head class="w-64">Created</Table.Head>
							<Table.Head class="w-24"><span class="sr-only">Actions</span></Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each visible as operator (operator.id)}
							<Table.Row>
								<Table.Cell class="font-medium">{operator.fullName}</Table.Cell>
								<Table.Cell class="tabular-nums">{operator.cardId}</Table.Cell>
								<Table.Cell>
									<div class="flex flex-wrap gap-1" aria-label="Allowed labels">
										{#each summarizeAllowedLabels(operator) as summary (summary)}
											<Badge variant="outline">{summary}</Badge>
										{/each}
									</div>
								</Table.Cell>
								<Table.Cell class="text-xs text-muted-foreground">
									<div class="break-all">{operator.createdBy}</div>
									<div>{dateTimmeUTCformatter(operator.createdAt)}</div>
								</Table.Cell>
								<Table.Cell>
									<div class="flex items-center justify-end gap-1">
										<EditOperatorDialog {operator} labels={labelGroups} />
										<DeleteBtn id={operator.id} actionRoute={'?/deleteOperator'} />
									</div>
								</Table.Cell>
							</Table.Row>
						{:else}
							<Table.Row>
								<Table.Cell colspan={5} class="py-6 text-center text-muted-foreground">
									No operators found
								</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>
		{/await}
	</section>
</main>
