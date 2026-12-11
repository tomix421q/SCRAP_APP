<script lang="ts">
	import ToNavigateBtn from '@/components/atoms/ToNavigateBtn.svelte';
	import type { PageProps } from './$types';
	import { enhance } from '$app/forms';
	import ResultInfo from '@/components/molecules/ResultInfo.svelte';
	import Label from '@/components/ui/label/label.svelte';
	import Input from '@/components/ui/input/input.svelte';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import Button from '@/components/ui/button/button.svelte';
	import { Plus, QrCode, X } from '@lucide/svelte';
	import { onMount, tick, untrack } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import LabelGroupsTable from '@/components/organism/Tables/LabelGroupsTable.svelte';
	import Pagination from '@/components/molecules/Pagination.svelte';
	import { currentConfirmDeleteId, editLabelGroupsData } from '@/stores/stores';
	import HelpTooltip from '@/components/atoms/HelpTooltip.svelte';
	import MineFilter from '@/components/molecules/MineFilter.svelte';
	import OwnersEditor from '@/components/molecules/OwnersEditor.svelte';
	import OwnerBadge from '@/components/molecules/OwnerBadge.svelte';
	import LabelPreview from '@/components/molecules/LabelPreview.svelte';
	import { canManageOwners } from '@/utils/adminAccess';
	import type { OwnedListItem, OwnerWithName } from '@/utils/ownershipLabels';
	import { ROLES } from '@/utils/types';
	import { usedValueItems } from '@/utils/usedValueItems';

	let { data, form }: PageProps = $props();
	let { groups, labelGroups, labelGroupsCount, totalPages, userId, ownerCandidates, usedProjects } =
		$derived(data.data);
	let { vProjects, role } = $derived(data);
	// Who is looking at the list; the table decides from it which owner / lock buttons to show.
	let actor = $derived.by(() => {
		const knownRole = ROLES.find((known) => known === role);
		return knownRole && userId ? { role: knownRole, userId } : null;
	});

	/** Owners and lock of the edited label: fresh from the list, or as stored when Edit was clicked. */
	function ownedEditItem(listed: OwnedListItem | undefined): OwnedListItem {
		return (
			listed ?? {
				owners: $editLabelGroupsData?.owners ?? [],
				isLocked: $editLabelGroupsData?.isLocked ?? false
			}
		);
	}

	/** Keeps the stored copy current, for when the label drops out of the reloaded list (e.g. "Mine"). */
	function saveEditOwners(owners: OwnerWithName[]) {
		if (!$editLabelGroupsData) return;
		const isLocked = owners.length > 0 && $editLabelGroupsData.isLocked;
		$editLabelGroupsData = { ...$editLabelGroupsData, owners, isLocked };
	}

	// vars
	let previewId = $state<number>();
	// Looked up in the list, so the preview follows a reloaded list.
	let previewLabel = $derived(labelGroups.find((item) => item.id === previewId));
	let isPreviewOpen = $state(false);
	let idEditLabel = $state<number>();
	let isSettingEdit = $state(false);
	let isSubmitting = $state(false);
	let isFormOpen = $state(false);
	let showForm = $derived(isFormOpen || idEditLabel !== undefined);

	let resetGroupCombo = $state(false);
	let groupSlots = $state<string[]>(['']);

	let label = $state('');
	let selectedVproject = $derived(page.url.searchParams.get('vProject') ?? '');
	let selectedGroupsIds = $derived(groupSlots.filter((val) => val && val.trim() !== ''));

	//
	// func
	function addGroupSlot() {
		groupSlots.push('');
	}
	function removeGroupSlot(index: number) {
		if (groupSlots.length === 1) {
			groupSlots[0] = '';
		} else {
			groupSlots.splice(index, 1);
		}
	}
	/** Opens an empty create form, also when an edit was open. */
	function openCreateForm() {
		if (idEditLabel) clearEditForm();
		isFormOpen = true;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}
	function closeCreateForm() {
		clearEditForm();
		isFormOpen = false;
	}
	async function clearEditForm() {
		label = '';
		selectedVproject = '';
		groupSlots = [''];
		resetGroupCombo = true;
		idEditLabel = undefined;
		$editLabelGroupsData = undefined;
	}

	let projectItems = $derived(
		vProjects.map((p: string) => ({
			id: p,
			name: p
		}))
	);
	// The form offers every project (a new one has no labels yet); the list filter only the used ones.
	let usedProjectItems = $derived(usedValueItems(usedProjects, selectedVproject));

	//
	// efect
	$effect(() => {
		if (isSettingEdit) return;

		const currentUrlParam = page.url.searchParams.get('vProject') ?? '';
		if (selectedVproject !== currentUrlParam) {
			if (!idEditLabel) {
				groupSlots = [''];
				selectedGroupsIds = [];
			}
			const url = new URL(page.url);
			if (selectedVproject) {
				url.searchParams.set('vProject', selectedVproject);
			} else {
				url.searchParams.delete('vProject');
			}

			goto(url.toString(), { keepFocus: true, noScroll: true, invalidateAll: true });
		}
	});

	//edit
	$effect(() => {
		const editData = $editLabelGroupsData;
		if (editData && editData.id !== idEditLabel) {
			isSettingEdit = true;
			untrack(() => {
				form = null;
				idEditLabel = editData.id;
				label = editData.code;
				selectedVproject = editData.vProject ? editData.vProject : '';
				// groups
				if (editData.groups && editData.groups.length > 0) {
					const ids = editData.groups.map((g) => g.id.toString());
					groupSlots = ids;
					selectedGroupsIds = ids;
				} else {
					selectedGroupsIds = [];
					groupSlots = [''];
				}
			});
			tick().then(() => {
				isSettingEdit = false;
			});
		}
	});

	onMount(() => {
		clearEditForm();
		$currentConfirmDeleteId = undefined;
	});
</script>

<ToNavigateBtn text="Back to admin panel" href="/admin" />
<main class="flex flex-col lg:flex-wrap gap-10">
	<!-- Outside the collapsible form, so save and delete results stay visible when it is closed. -->
	<ResultInfo data={form} />
	<!-- Form create/edit -->
	<section
		class="w-full {showForm
			? 'flex'
			: 'hidden'} max-md:flex-col gap-5 justify-between lg:justify-center"
	>
		<form
			method="POST"
			action={idEditLabel ? '?/editLabel' : '?/createLabel'}
			use:enhance={({ formData }) => {
				formData.set('labelNumber', label);
				formData.set('vProject', selectedVproject);
				formData.set('groups', JSON.stringify(selectedGroupsIds));
				isSubmitting = true;
				return async ({ update, result }) => {
					if (result?.type === 'success') {
						window.scrollTo({ top: 0, behavior: 'smooth' });
						resetGroupCombo = true;
						clearEditForm();
						isFormOpen = false;
					}

					await update({ reset: false });
					isSubmitting = false;
				};
			}}
			class="formNormalize relative md:w-[840px]"
		>
			<!-- Owners (edit only): owners, MODERATOR and ADMIN add and remove them here, apart from Save. -->
			{#if idEditLabel && $editLabelGroupsData}
				{@const owned = ownedEditItem(labelGroups.find((item) => item.id === idEditLabel))}
				{@const canManage = actor !== null && canManageOwners(actor, owned)}
				<div class="absolute top-3 right-3 lg:top-5 lg:right-5">
					<OwnerBadge
						item={owned}
						editor={canManage || owned.owners.length > 1 ? ownerEditor : undefined}
					/>
				</div>
				{#snippet ownerEditor()}
					{#if idEditLabel && $editLabelGroupsData}
						{#key idEditLabel}
							<OwnersEditor
								itemId={idEditLabel}
								itemName={$editLabelGroupsData.code}
								item={owned}
								{canManage}
								candidates={ownerCandidates}
								onsaved={saveEditOwners}
							/>
						{/key}
					{/if}
				{/snippet}
			{/if}
			<h1 class="mx-auto lg:mb-5 font-semibold text-2xl flex items-center gap-2">
				<QrCode class="size-8 stroke-info" />{idEditLabel
					? `Edit group #${idEditLabel}`
					: 'Create new label group'}
			</h1>
			<!-- if edit  -->
			<input type="text" hidden name="id" bind:value={idEditLabel} />

			<!-- Label input -->
			<article class="flex flex-col w-full justify-between lg:items-center gap-2 lg:flex-row">
				<div class="flex items-center gap-2">
					<Label for="labelNumber" class="text-sm md:text-lg">Label code</Label>
					<HelpTooltip label="Pomoc k labelom a maskám">
						<div class="space-y-3 [&_code]:text-warning">
							<div>
								<p class="font-semibold text-info">Maska DMC</p>
								<p>Naskenovaný DMC sa musí zhodovať s maskou celý. Na veľkosti písmen nezáleží.</p>
								<p class="mt-1">
									<code>*</code> = 1 a viac písmen alebo číslic. Pomlčku ani medzeru nezastúpi. Na
									počte
									<code>*</code> nezáleží.
								</p>
								<p class="mt-1">Príklad: <code>ABC-*</code> → <code>ABC-12345</code> ✓</p>
							</div>
							<div>
								<p class="font-semibold text-info">Strana dielu (nepovinné)</p>
								<p>
									Pridaj <code>{'{SIDE}'}</code> kamkoľvek do masky. DMC potom musí niekde obsahovať
									<code>FR</code>, <code>FL</code>, <code>RR</code> alebo <code>RL</code>.
								</p>
								<p class="mt-1">
									Príklad: <code>{'{SIDE}'}ABC-*</code> → <code>ABC-FR123</code> ✓,
									<code>ABC-123</code> ✗
								</p>
							</div>
							<div>
								<p class="font-semibold text-info">Quantity scrap</p>
								<p>
									<code>QNT-SCRAP-</code> + linka alebo projekt (napr. <code>QNT-SCRAP-540</code>)
									nie je maska DMC. Operátor ho vyberie tlačidlom Quantity scrap a zadá množstvá pre
									priradené skupiny dielov.
								</p>
							</div>
						</div>
					</HelpTooltip>
				</div>
				<Input
					type="text"
					name="labelNumber"
					id="labelNumber"
					bind:value={label}
					placeholder="Insert label"
					class="inputNormalize lg:w-[360px] mr-12 text-xl! text-warning tracking-widest"
					autocomplete={'off'}
					required
				/>
			</article>

			<!--  -->
			<!-- vProject dynamic combo -->
			<article class="flex flex-col w-full lg:w-full justify-between gap-2 lg:flex-row">
				<Label for="projectId" class="text-sm md:text-lg"
					>Project <span class="text-sm text-chart-info capitalize tracking-widest">[filter]</span
					></Label
				>
				<div class="w-full justify-end flex gap-2">
					<Combobox
						dataBox={projectItems}
						bind:value={selectedVproject}
						bind:reset={resetGroupCombo}
						id="projectId"
					/>
					<Button
						type="button"
						title="Remove item"
						size="icon"
						variant="ghost"
						class={selectedVproject
							? 'flex text-destructive bg-destructive/10 hover:bg-destructive/50'
							: 'invisible'}
						onclick={() => (selectedVproject = '')}
					>
						<X />
					</Button>
				</div>
			</article>

			<!--  -->
			<!-- Groups dynamic combo -->
			<article class="flex flex-col gap-2 w-full lg:w-full">
				<ul
					class="flex flex-col gap-2 space-y-1 w-full max-h-[520px] overscroll-y-auto overflow-auto overflow-x-hidden"
				>
					{#each groupSlots as currentGroupId, index (index)}
						{@const availableGroups = groups.filter(
							(group: any) =>
								!selectedGroupsIds.includes(String(group.id)) || String(group.id) === currentGroupId
						)}
						<li class="flex flex-col lg:flex-row gap-1 justify-between">
							<Label for={`group-slot-${index}`} class="text-sm md:text-lg"
								>Group <span class="text-sm text-chart-info capitalize tracking-widest my-auto"
									>[{index + 1}]</span
								></Label
							>
							<div class="flex gap-2">
								<Combobox
									dataBox={availableGroups}
									bind:value={groupSlots[index]}
									id={`group-slot-${index}`}
									nameLabel={'name'}
								/>
								<Button
									type="button"
									title="Remove item"
									size="icon"
									variant="ghost"
									class={(index === 0 && currentGroupId) || index > 0
										? 'flex text-destructive bg-destructive/10 hover:bg-destructive/50'
										: 'invisible'}
									onclick={() => removeGroupSlot(index)}><X /></Button
								>
							</div>
						</li>
					{/each}
				</ul>
				<Button
					type="button"
					size="sm"
					variant="outline"
					onclick={addGroupSlot}
					class=" mx-auto lg:mr-36 text-chart-1 bg-chart-1/10"><Plus /> Add more groups</Button
				>
			</article>

			<section class="flex *:flex-1 gap-6 mt-12">
				{#if idEditLabel}
					<Button
						disabled={isSubmitting}
						variant="destructive"
						onclick={() => {
							clearEditForm();
							isFormOpen = false;
						}}>Close Edit</Button
					>
				{:else}
					<Button type="button" variant="secondary" onclick={closeCreateForm}>Cancel</Button>
				{/if}
				<Button type="submit" disabled={isSubmitting}>
					{#if isSubmitting}
						<span>Submitting...</span>
					{:else}
						{idEditLabel ? 'Edit label' : 'Create label group'}
					{/if}
				</Button>
			</section>
		</form>
	</section>

	<!-- List label groups -->
	<section class="z-50">
		<LabelGroupsTable
			{labelGroups}
			{labelGroupsCount}
			{actor}
			headerText="Label groups"
			onpreview={(item) => {
				previewId = item.id;
				isPreviewOpen = true;
			}}
		>
			{#snippet filters()}
				<!-- List filter: project (shared with the form, so locked while editing) -->
				<div class="flex items-center gap-1">
					<MineFilter />
					<Combobox
						dataBox={usedProjectItems}
						bind:value={selectedVproject}
						disabled={idEditLabel !== undefined}
						width="xs"
						firstText="All projects"
						triggerClass="w-40! min-h-8! h-8! py-0! text-xs! bg-transparent border border-border/40! hover:bg-foreground/5 shadow-none"
					/>
					{#if selectedVproject && idEditLabel === undefined}
						<Button
							type="button"
							title="Clear project"
							size="icon"
							variant="ghost"
							class="size-8 text-destructive bg-destructive/10 hover:bg-destructive/50"
							onclick={() => (selectedVproject = '')}
						>
							<X />
						</Button>
					{/if}
					<Button type="button" size="sm" class="h-8 text-xs" onclick={openCreateForm}>
						<Plus class="size-4" /> New label
					</Button>
				</div>
			{/snippet}
		</LabelGroupsTable>
	</section>

	<LabelPreview label={previewLabel} bind:open={isPreviewOpen} />

	<section class="z-50">
		<Pagination {totalPages} />
	</section>
</main>
