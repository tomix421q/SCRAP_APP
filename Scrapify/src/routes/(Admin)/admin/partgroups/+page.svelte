<script lang="ts">
	import ToNavigateBtn from '@/components/atoms/ToNavigateBtn.svelte';
	import type { PageProps } from './$types';
	import { deserialize, enhance } from '$app/forms';
	import ResultInfo from '@/components/molecules/ResultInfo.svelte';
	import Label from '@/components/ui/label/label.svelte';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import Button from '@/components/ui/button/button.svelte';
	import Input from '@/components/ui/input/input.svelte';
	import { navigating, page } from '$app/state';
	import { onMount, tick, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { ChevronRight, DatabaseArrowDownIcon, Group, Plus, X } from '@lucide/svelte';
	import HelpTooltip from '@/components/atoms/HelpTooltip.svelte';
	import GuideLink from '@/components/molecules/GuideLink.svelte';
	import NewGroupTable from '@/components/organism/Tables/NewGroupTable.svelte';
	import Pagination from '@/components/molecules/Pagination.svelte';
	import MineFilter from '@/components/molecules/MineFilter.svelte';
	import OwnersEditor from '@/components/molecules/OwnersEditor.svelte';
	import OwnerBadge from '@/components/molecules/OwnerBadge.svelte';
	import PartGroupPreview from '@/components/molecules/PartGroupPreview.svelte';
	import { canManageOwners } from '@/utils/adminAccess';
	import type { OwnedListItem, OwnerWithName } from '@/utils/ownershipLabels';
	import Checkbox from '@/components/ui/checkbox/checkbox.svelte';
	import { QAD_COMPONENTS_TYPES } from '@/utils/qadComponentsTypes';
	import { currentConfirmDeleteId, editPartGroupData } from '@/stores/stores';
	import Separator from '@/components/ui/separator/separator.svelte';
	import { resizeImageToJpeg } from '@/utils/frontHelp';
	import { PART_SIDES, type PartSide } from '@/utils/partGroupVisibility';
	import { Badge } from '@/components/ui/badge';
	import { ROLES, type CrossProjectPart, type SearchedPart } from '@/utils/types';
	import { findCrossProjectParts } from '@/utils/crossProjectParts';
	import { formatPartName } from '@/utils/partName';
	import { usedValueItems } from '@/utils/usedValueItems';

	function emptyHiddenSides(): Record<PartSide, boolean> {
		return { FR: false, FL: false, RR: false, RL: false };
	}

	let { data, form }: PageProps = $props();
	let {
		groups,
		groupsCount,
		parts,
		scrapCodes,
		totalPages,
		userId,
		ownerCandidates,
		usedProjects
	} = $derived(data.data);
	let { vProjects, role } = $derived(data);
	// Who is looking at the list; the table decides from it which owner / lock buttons to show.
	let actor = $derived.by(() => {
		const knownRole = ROLES.find((known) => known === role);
		return knownRole && userId ? { role: knownRole, userId } : null;
	});

	/** Owners and lock of the edited group: fresh from the list, or as stored when Edit was clicked. */
	function ownedEditItem(listed: OwnedListItem | undefined): OwnedListItem {
		return (
			listed ?? {
				owners: $editPartGroupData?.owners ?? [],
				isLocked: $editPartGroupData?.isLocked ?? false
			}
		);
	}

	/** Keeps the stored copy current, for when the group drops out of the reloaded list (e.g. "Mine"). */
	function saveEditOwners(owners: OwnerWithName[]) {
		if (!$editPartGroupData) return;
		const isLocked = owners.length > 0 && $editPartGroupData.isLocked;
		$editPartGroupData = { ...$editPartGroupData, owners, isLocked };
	}

	// vars
	// Part group shown in the read-only preview modal; null while it is closed.
	let previewGroupId = $state<number | null>(null);
	let idEditGroup = $state<number>();
	let isSettingEdit = $state(false);
	// The form stays collapsed until "New part group" or a row's edit opens it; hidden, not unmounted.
	let isFormOpen = $state(false);
	let showForm = $derived(isFormOpen || idEditGroup !== undefined);
	let isSubmitting = $state(false);

	let resetProjectCombo = $state(false);
	let partSlots = $state<string[]>(['']);
	let scrapSlots = $state<string[]>(['']);

	let selectedVproject = $state(page.url.searchParams.get('vProject') ?? '');
	// Read-only: assigning to them detaches them from the slots, and the form then submits stale lists.
	const selectedPartIds = $derived(partSlots.filter((val) => val && val.trim() !== ''));
	const selectedScrapCodes = $derived(scrapSlots.filter((val) => val && val.trim() !== ''));
	// Slot marked as Other component scrap code; at most one per group, so a single index acts as a radio.
	// Tied to the slot (not the code) so changing the slot's code keeps the flag.
	let otherComponentSlotIndex = $state<number | null>(null);
	let partGroupName = $state('');
	let interfaceName = $state('');
	let isRebuild = $state(false);
	let cannotBeMainReason = $state(false);
	let hiddenInScrap = $state(false);
	// Turning it on checks and locks "Cannot be reason" and "Hide in scrap mode"; off only unlocks them.
	let invisibleInRebuild = $state(false);
	let hiddenInRebuild = $state<Record<PartSide, boolean>>(emptyHiddenSides());
	let qadSelectedItemType = $state('');

	// Part numbers of another project (or of none), known from the edited group or picked in the search.
	// Their slots show a read-only row instead of the project part combobox.
	let knownCrossParts = $state<CrossProjectPart[]>([]);
	// Re-checked against the selected project: a legacy group without a project may get one in edit.
	let crossPartByMaterial = $derived(
		new Map(
			findCrossProjectParts(knownCrossParts, selectedVproject).map((part) => [part.Material, part])
		)
	);
	let hasCrossProjectPart = $derived(selectedPartIds.some((id) => crossPartByMaterial.has(id)));
	// A group with a cross-project part number cannot have a QAD identity (the server refuses it).
	let qadIdentityToSave = $derived(hasCrossProjectPart ? '' : qadSelectedItemType);

	// Search of part numbers in other projects
	const SEARCH_MIN_LENGTH = 3;
	let searchQuery = $state('');
	let searchResults = $state<SearchedPart[]>([]);
	let searchPick = $state('');
	let isSearching = $state(false);
	let hasSearched = $state(false);
	let searchError = $state('');
	// Project the shown results were searched for; results of another project are not offered.
	let searchedProject = $state('');
	// Plain counter, not state: a response is applied only if no newer search or reset happened since.
	let searchRequestId = 0;
	let isSearchBlocked = $derived(qadIdentityToSave.length > 0 || !selectedVproject);
	let canSearch = $derived(
		!isSearchBlocked && !isSearching && searchQuery.trim().length >= SEARCH_MIN_LENGTH
	);
	let hasCurrentResults = $derived(hasSearched && searchedProject === selectedVproject);
	// Part numbers the group already has are not offered again.
	let offeredSearchResults = $derived(
		hasCurrentResults
			? searchResults.filter((part) => !selectedPartIds.includes(part.Material))
			: []
	);
	let searchPickText = $derived(
		isSearchBlocked
			? 'Search is off'
			: isSearching
				? 'Searching...'
				: searchError
					? searchError
					: !hasCurrentResults
						? 'Search first'
						: offeredSearchResults.length > 0
							? `${offeredSearchResults.length} results, select part`
							: 'No part numbers found'
	);
	// The search section folds away after each pick so the part list stays in view.
	let isPartSearchOpen = $state(false);

	// photo
	// `Input` has a `null` fallback for `ref`, so the bound variable must start as null (not undefined).
	let photoInput = $state<HTMLInputElement | null>(null);
	let photoFile = $state<File | null>(null);
	let photoPreviewUrl = $state<string | null>(null);
	let photoError = $state('');
	let removePhoto = $state(false);
	let existingPhotoUrl = $derived(
		$editPartGroupData?.photoFile
			? `/api/partgroup-photo/${$editPartGroupData.id}?v=${new Date($editPartGroupData.updatedAt).getTime()}`
			: null
	);
	let shownPhotoUrl = $derived(photoPreviewUrl ?? (removePhoto ? null : existingPhotoUrl));
	// The server refuses a new project on edit; a legacy group without one may still get it.
	let isProjectLocked = $derived(Boolean(idEditGroup && $editPartGroupData?.vProject));

	// List name search (URL param `q`), debounced; resets pagination.
	let nameSearch = $state(page.url.searchParams.get('q') ?? '');
	let nameSearchTimer: ReturnType<typeof setTimeout> | undefined;
	function onNameSearch(value: string) {
		nameSearch = value;
		clearTimeout(nameSearchTimer);
		nameSearchTimer = setTimeout(() => {
			const url = new URL(page.url);
			if (value.trim()) url.searchParams.set('q', value.trim());
			else url.searchParams.delete('q');
			url.searchParams.delete('page');
			goto(url.toString(), { keepFocus: true, noScroll: true });
		}, 300);
	}

	let isLoadingParts = $derived(Boolean(navigating.to?.url.searchParams.has('vProject')));

	let projectItems = $derived(
		vProjects.map((p: string) => ({
			id: p,
			name: p
		}))
	);
	// The form offers every project (a new one has no groups yet); the list filter only the used ones.
	let usedProjectItems = $derived(usedValueItems(usedProjects, selectedVproject));
	let filteredQadItems = $derived.by(() => {
		return QAD_COMPONENTS_TYPES.map((item) => ({
			id: `${item.itemType}__${item.project}-${item.description}`,
			name: `[${item.itemType}] - ${item.project}_${item.description}`
		}));
	});

	function addPartSlot() {
		partSlots.push('');
	}

	async function searchOtherProjectParts() {
		if (!canSearch) return;
		const requestId = ++searchRequestId;
		const project = selectedVproject;
		isSearching = true;
		searchError = '';
		let parts: SearchedPart[] | null = null;
		try {
			const body = new FormData();
			body.set('query', searchQuery);
			body.set('vProject', project);
			const response = await fetch('?/searchParts', {
				method: 'POST',
				body,
				headers: { 'x-sveltekit-action': 'true' }
			});
			const result = deserialize(await response.text());
			if (result.type === 'success') {
				parts = (result.data as { parts?: SearchedPart[] } | undefined)?.parts ?? [];
			}
		} catch {
			// Reported below like a failed action.
		}
		// A newer search or a form reset happened meanwhile: drop this response.
		if (requestId !== searchRequestId) return;
		searchResults = parts ?? [];
		searchError = parts ? '' : 'Search failed, try again';
		searchedProject = project;
		hasSearched = true;
		isSearching = false;
	}

	/** Adds a searched part number as a new cross-project row (fills an empty slot first). */
	function addSearchedPart(id: string) {
		const part = searchResults.find((result) => result.id === id);
		searchPick = '';
		isPartSearchOpen = false;
		if (!part || selectedPartIds.includes(part.Material)) return;
		const { Material, Description, Side, Project } = part;
		if (!knownCrossParts.some((known) => known.Material === Material)) {
			knownCrossParts.push({ Material, Description, Side, Project });
		}
		const emptySlot = partSlots.findIndex((slot) => !slot.trim());
		if (emptySlot >= 0) partSlots[emptySlot] = Material;
		else partSlots.push(Material);
	}

	function resetPartSearch() {
		searchRequestId++;
		isSearching = false;
		searchedProject = '';
		searchQuery = '';
		searchResults = [];
		searchPick = '';
		hasSearched = false;
		searchError = '';
		isPartSearchOpen = false;
	}

	function removePartSlot(index: number) {
		if (partSlots.length === 1) {
			partSlots[0] = '';
		} else {
			partSlots.splice(index, 1);
		}
	}
	function addScrapSlot() {
		scrapSlots.push('');
	}
	function removeScrapSlot(index: number) {
		if (scrapSlots.length === 1) {
			scrapSlots[0] = '';
			otherComponentSlotIndex = null;
		} else {
			scrapSlots.splice(index, 1);
			if (otherComponentSlotIndex === index) otherComponentSlotIndex = null;
			else if (otherComponentSlotIndex !== null && otherComponentSlotIndex > index)
				otherComponentSlotIndex -= 1;
		}
	}

	function resetPhoto() {
		if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
		photoFile = null;
		photoPreviewUrl = null;
		photoError = '';
		removePhoto = false;
		if (photoInput) photoInput.value = '';
	}

	async function onPhotoSelected(event: Event) {
		const file = (event.currentTarget as HTMLInputElement).files?.[0];
		if (!file) return;
		photoError = '';
		try {
			const resized = await resizeImageToJpeg(file);
			if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
			photoFile = resized;
			photoPreviewUrl = URL.createObjectURL(resized);
			removePhoto = false;
		} catch (err) {
			photoFile = null;
			photoPreviewUrl = null;
			photoError = err instanceof Error ? err.message : 'Image could not be processed.';
			if (photoInput) photoInput.value = '';
		}
	}

	async function clearEditForm() {
		resetPhoto();
		idEditGroup = undefined;
		partGroupName = '';
		interfaceName = '';
		isRebuild = false;
		cannotBeMainReason = false;
		hiddenInScrap = false;
		invisibleInRebuild = false;
		hiddenInRebuild = emptyHiddenSides();
		qadSelectedItemType = '';
		knownCrossParts = [];
		resetPartSearch();
		partSlots = [''];
		scrapSlots = [''];
		otherComponentSlotIndex = null;
		$editPartGroupData = undefined;
	}

	/** Opens an empty create form, also when an edit was open. */
	function openCreateForm() {
		if (idEditGroup) clearEditForm();
		isFormOpen = true;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function closeCreateForm() {
		clearEditForm();
		isFormOpen = false;
	}

	// efect
	$effect(() => {
		if (isSettingEdit) return;

		const currentUrlParam = page.url.searchParams.get('vProject') ?? '';
		if (selectedVproject !== currentUrlParam) {
			// selectedPartIds / selectedScrapCodes are $derived from the slots; never overwrite them,
			// otherwise the form shows parts but submits an empty list (wiping materials on edit).
			if (!idEditGroup) {
				partSlots = [''];
				scrapSlots = [''];
				otherComponentSlotIndex = null;
			}

			const url = new URL(page.url);
			if (selectedVproject) {
				url.searchParams.set('vProject', selectedVproject);
			} else {
				url.searchParams.delete('vProject');
			}

			goto(url.toString(), {
				keepFocus: true,
				noScroll: true,
				invalidateAll: true
			});
		}
	});

	// edit effect
	$effect(() => {
		const editData = $editPartGroupData;
		if (editData && editData.id !== idEditGroup) {
			isSettingEdit = true;

			untrack(() => {
				form = null;
				resetPhoto();
				idEditGroup = editData.id;
				selectedVproject = editData.vProject ? editData.vProject : '';

				// Parts / Materials
				knownCrossParts = groups.find((group) => group.id === editData.id)?.crossProjectParts ?? [];
				resetPartSearch();
				partSlots =
					editData.materials && editData.materials.length > 0
						? editData.materials.map((p) => p.material)
						: [''];
				// Scrap codes
				scrapSlots =
					editData.scrapCodes && editData.scrapCodes.length > 0
						? editData.scrapCodes.map((sc) => sc.code)
						: [''];
				const flaggedIndex = editData.scrapCodes?.findIndex((sc) => sc.isOtherComponent) ?? -1;
				otherComponentSlotIndex = flaggedIndex >= 0 ? flaggedIndex : null;
				// Group name
				partGroupName = editData.name ?? '';
				interfaceName = editData.interfaceName ?? '';
				isRebuild = editData.isRebuild;
				cannotBeMainReason = editData.isRebuild && editData.cannotBeMainReason;
				hiddenInScrap = editData.hiddenInScrap;
				invisibleInRebuild = editData.isRebuild && editData.invisibleInRebuild;
				hiddenInRebuild = {
					FR: editData.hiddenInRebuildFR ?? false,
					FL: editData.hiddenInRebuildFL ?? false,
					RR: editData.hiddenInRebuildRR ?? false,
					RL: editData.hiddenInRebuildRL ?? false
				};
				qadSelectedItemType = editData.qadIdentity ?? '';

				// applyFilter();
				tick().then(() => {
					isSettingEdit = false;
				});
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
			action={idEditGroup ? '?/editGroup' : '?/createPartGroup'}
			enctype="multipart/form-data"
			use:enhance={({ formData }) => {
				formData.set('vProject', selectedVproject);
				formData.set('partNumbers', JSON.stringify(selectedPartIds));
				formData.set(
					'scrapCodes',
					JSON.stringify(
						scrapSlots
							.map((code, index) => ({
								code,
								isOtherComponent: index === otherComponentSlotIndex
							}))
							.filter(({ code }) => code && code.trim() !== '')
					)
				);
				formData.set('groupName', partGroupName);
				formData.set('interfaceName', interfaceName);
				formData.set('qadIdentity', qadIdentityToSave);
				// Mode options are off (sent as false) while a cross-project part number is in the list;
				// the form keeps them, so removing that part number brings them back.
				const modeOptionsApply = !hasCrossProjectPart;
				const rebuild = modeOptionsApply && isRebuild;
				formData.set('isRebuild', JSON.stringify(rebuild));
				formData.set('cannotBeMainReason', JSON.stringify(rebuild && cannotBeMainReason));
				formData.set('hiddenInScrap', JSON.stringify(modeOptionsApply && hiddenInScrap));
				formData.set('invisibleInRebuild', JSON.stringify(rebuild && invisibleInRebuild));
				for (const side of PART_SIDES) {
					formData.set(
						`hiddenInRebuild${side}`,
						JSON.stringify(modeOptionsApply && hiddenInRebuild[side])
					);
				}
				if (photoFile) formData.set('photo', photoFile);
				formData.set('removePhoto', JSON.stringify(removePhoto));
				isSubmitting = true;
				return async ({ update, result }) => {
					if (result?.type === 'success') {
						clearEditForm();
						isFormOpen = false;
						window.scrollTo({ top: 0, behavior: 'smooth' });
					}

					await update();
					isSubmitting = false;
				};
			}}
			class="formNormalize relative"
		>
			<!-- Owners (edit only): owners, MODERATOR and ADMIN add and remove them here, apart from Save. -->
			{#if idEditGroup && $editPartGroupData}
				{@const owned = ownedEditItem(groups.find((item) => item.id === idEditGroup))}
				{@const canManage = actor !== null && canManageOwners(actor, owned)}
				<div class="absolute top-3 right-3 lg:top-5 lg:right-5">
					<OwnerBadge
						item={owned}
						editor={canManage || owned.owners.length > 1 ? ownerEditor : undefined}
					/>
				</div>
				{#snippet ownerEditor()}
					{#if idEditGroup && $editPartGroupData}
						{#key idEditGroup}
							<OwnersEditor
								itemId={idEditGroup}
								itemName={$editPartGroupData.name}
								item={owned}
								{canManage}
								candidates={ownerCandidates}
								onsaved={saveEditOwners}
							/>
						{/key}
					{/if}
				{/snippet}
			{/if}
			<h1 class="mx-auto md:mb-6 text-2xl font-semibold tracking-wider flex items-center gap-2">
				<Group class="size-8 stroke-info" />{idEditGroup
					? `Edit component group #${idEditGroup}`
					: 'Create new component group'}
			</h1>
			<!--  -->
			<!-- if edit  -->
			<input type="text" hidden name="id" bind:value={idEditGroup} />

			<!--  -->
			<!-- Project -->
			<div class="md:flex gap-2 items-center mb-4">
				<article class="flex flex-col justify-between w-full lg:flex-row">
					<Label for="vProject" class="text-sm md:text-lg"
						>vProject <span class="text-sm text-chart-info capitalize tracking-widest"
							>[filter]</span
						></Label
					>
					<div class="flex items-center text-right gap-1">
						<div class="font-bold text-chart-1 flex flex-col text-xs">
							<span>{parts.length} Part nums</span>
							<span>{scrapCodes.length} Scrap codes</span>
						</div>
						<Combobox
							dataBox={projectItems}
							bind:value={selectedVproject}
							bind:reset={resetProjectCombo}
							disabled={isProjectLocked}
							id="vProject"
						/>
						<Button
							type="button"
							title="Remove item"
							size="icon"
							variant="ghost"
							class={selectedVproject && !isProjectLocked
								? 'flex text-destructive bg-destructive/10 hover:bg-destructive/50'
								: 'hidden'}
							onclick={() => (selectedVproject = '')}
						>
							<X />
						</Button>
					</div>
				</article>
			</div>
			{#if isProjectLocked}
				<p class="-mt-2 mb-4 text-sm text-muted-foreground">
					The project cannot be changed after the group is created. Create a new group for another
					project.
				</p>
			{/if}

			<!--  -->
			<!-- Parts && Scrap codes -->
			<div class="flex flex-col gap-8 mb-4">
				<!-- parts  -->
				<article class="flex flex-col gap-2 w-full">
					<ul
						class="flex flex-col gap-2 space-y-1 max-h-[520px] overscroll-y-auto overflow-auto w-full overflow-x-hidden"
					>
						{#each partSlots as currentPartId, index (index)}
							{@const availableParts = parts.filter(
								(part: any) =>
									!selectedPartIds.includes(String(part.id)) || String(part.id) === currentPartId
							)}
							{@const crossPart = crossPartByMaterial.get(currentPartId)}
							<li class="flex flex-col lg:flex-row justify-between">
								<Label
									for={`part-slot-${index}`}
									class="text-sm md:text-lg flex flex-1 justify-between"
								>
									<span class="">vPart</span>
									<span class="text-sm text-chart-info capitalize">[{index + 1}]</span>
								</Label>
								<div class="flex gap-1 relative">
									{#if isLoadingParts}
										<span
											class="absolute inset-0 bg-chart-5 flex items-center gap-4 z-20 justify-center rounded-lg"
											>Loading parts... <DatabaseArrowDownIcon
												class="animate-bounce size-6 stroke-chart-1"
											/></span
										>
									{/if}

									{#if crossPart}
										<!-- Read-only: to use another part, remove this one and add a new one. -->
										<Combobox
											readonlyText={formatPartName(crossPart)}
											id={`part-slot-${index}`}
											width={'xl'}
										>
											{#snippet trailing()}
												<!-- Quantity scrap colour (`scrapRecordTypeBadgeVariant`): such groups are quantity scrap only. -->
												<Badge variant="chart-2" title="Project of this part number">
													{crossPart.Project?.trim() || 'No project'}
												</Badge>
											{/snippet}
										</Combobox>
									{:else}
										<Combobox
											dataBox={availableParts}
											bind:value={partSlots[index]}
											id={`part-slot-${index}`}
											width={'xl'}
											nameLabel={'name'}
											firstText={selectedVproject ? 'Select part' : 'Select project first'}
										/>
									{/if}
									<Button
										type="button"
										title="Remove item"
										size="icon"
										variant="ghost"
										class={(index === 0 && currentPartId) || index > 0
											? 'flex text-destructive bg-destructive/10 hover:bg-destructive/50'
											: 'invisible'}
										onclick={() => removePartSlot(index)}
									>
										<X />
									</Button>
								</div>
							</li>
						{/each}
					</ul>
					<Button
						type="button"
						size="sm"
						variant="outline"
						onclick={addPartSlot}
						class="w-full mx-auto text-chart-1 bg-chart-1/10"><Plus /> Add more parts</Button
					>

					<!-- Part numbers of other projects (e.g. universal clips filed under one project only) -->
					<details bind:open={isPartSearchOpen} class="group mt-4">
						<summary
							class="flex items-center gap-2 cursor-pointer list-none text-sm md:text-lg [&::-webkit-details-marker]:hidden"
						>
							<ChevronRight
								class="size-5 text-muted-foreground transition-transform group-open:rotate-90"
							/>
							Cross-project part number
						</summary>
						<div class="flex flex-col gap-2 mt-2">
							<div class="flex gap-2 items-center">
								<Input
									type="text"
									id="part-search"
									aria-label="Cross-project part number"
									bind:value={searchQuery}
									placeholder="Part number or description, at least 3 characters"
									class="inputNormalize"
									autocomplete={'off'}
									disabled={isSearchBlocked}
									onkeydown={(event) => {
										// Enter would submit the whole part group form.
										if (event.key !== 'Enter') return;
										event.preventDefault();
										searchOtherProjectParts();
									}}
								/>
								<Button
									type="button"
									variant="outline"
									disabled={!canSearch}
									onclick={searchOtherProjectParts}>Search</Button
								>
							</div>
							<Combobox
								dataBox={offeredSearchResults}
								bind:value={searchPick}
								id="part-search-results"
								width={'xl'}
								nameLabel={'name'}
								firstText={searchPickText}
								emptyText="No part numbers found"
								disabled={isSearchBlocked || offeredSearchResults.length === 0}
								onchange={(id) => id && addSearchedPart(id)}
							/>
							{#if qadIdentityToSave}
								<p class="text-sm text-chart-warning">
									Clear the QAD identity to add part numbers of another project.
								</p>
							{/if}
						</div>
					</details>
				</article>

				<!-- scrap -->
				<article class="flex flex-col gap-2 w-full">
					<!-- Column header for the "other component" checkboxes at the end of each row -->
					<div class="flex justify-end">
						<span class="w-20 shrink-0 text-center text-xs leading-tight text-muted-foreground">
							Is other component?
						</span>
					</div>
					<ul
						class="flex flex-col gap-2 space-y-1 max-h-[520px] overscroll-y-auto overflow-auto w-full overflow-x-hidden"
					>
						{#each scrapSlots as currentScrapCode, index (index)}
							{@const availableScrapCodes = scrapCodes
								.filter(
									(sc: any) =>
										!selectedScrapCodes.includes(sc.Reason_Code) ||
										sc.Reason_Code === currentScrapCode
								)
								.map((sc: any) => ({ ...sc, id: String(sc.Reason_Code ?? sc.id) }))}
							<li class="flex flex-col lg:flex-row justify-between">
								<Label
									for={`scrap-slot-${index}`}
									class="text-sm md:text-lg flex flex-1 justify-between"
								>
									<span>vScrap</span>
									<span class="text-sm text-chart-info capitalize">[{index + 1}]</span>
								</Label>
								<div class="flex gap-1">
									<Combobox
										dataBox={availableScrapCodes.map((scrapCodes: any) => ({
											id: scrapCodes.Reason_Code,
											name: `[${scrapCodes.Reason_Code}] - ${scrapCodes.Reason_Description} - ${scrapCodes.Reason_Process_EN}`
										}))}
										bind:value={scrapSlots[index]}
										id={`scrap-slot-${index}`}
										width="xl"
										nameLabel={'name'}
										firstText={selectedVproject ? 'Select scrap' : 'Select project first'}
									/>
									<Button
										type="button"
										title="Remove item"
										size="icon"
										variant="ghost"
										class={(index === 0 && currentScrapCode) || index > 0
											? 'flex text-destructive bg-destructive/10 hover:bg-destructive/50'
											: 'invisible'}
										onclick={() => removeScrapSlot(index)}
									>
										<X />
									</Button>
									<!-- Flag of the Other component scrap code; labelled once in the header above -->
									<span class="flex h-9 w-20 shrink-0 items-center justify-center">
										<Checkbox
											id={`scrap-other-component-${index}`}
											aria-label="Is other component?"
											title="This code is written to the other part groups when this group is their cause."
											class="size-5! ring-2 ring-primary"
											disabled={!currentScrapCode}
											checked={Boolean(currentScrapCode) && index === otherComponentSlotIndex}
											onCheckedChange={(checked) => {
												otherComponentSlotIndex = checked ? index : null;
											}}
										/>
									</span>
								</div>
							</li>
						{/each}
					</ul>
					<Button
						size="sm"
						variant="outline"
						type="button"
						onclick={addScrapSlot}
						class="w-full mx-auto text-chart-1 bg-chart-1/10"
					>
						<Plus /> Add more scrap codes
					</Button>
				</article>
			</div>
			<Separator />
			<!--  -->
			<!-- Group name && Interface name -->
			<div class="flex flex-col gap-8 mt-2">
				<!-- group name !!! -->
				<article class="flex flex-col w-full lg:flex-row items-center max-sm:mb-2 gap-2">
					<Label for="groupName" class="text-sm md:text-lg lg:w-[200px]">Group name</Label>
					<Input
						type="text"
						name="groupName"
						id="groupName"
						bind:value={partGroupName}
						placeholder="Detailed name for group"
						class="inputNormalize  text-lg! text-warning"
						required
						autocomplete={'off'}
					/>
				</article>
				<!-- interface name !!! -->
				<article class="flex flex-col w-full lg:flex-row items-center gap-2">
					<Label for="interfaceName" class="text-sm md:text-lg lg:w-[200px]">Interface name</Label>
					<Input
						type="text"
						name="interfaceName"
						id="interfaceName"
						bind:value={interfaceName}
						placeholder="Simple group name for operator"
						class="inputNormalize text-lg! text-warning"
						required
						autocomplete={'off'}
					/>
				</article>
			</div>

			<!-- Mode options: two bordered boxes, independent of each other -->
			<div class="relative mt-3">
				<div class="grid grid-cols-1 gap-3 md:grid-cols-2" inert={hasCrossProjectPart}>
					<fieldset class="rounded-md border-2 border-chart-warning px-3 pb-3">
						<legend class="flex items-center gap-2 px-2 text-sm text-chart-warning">
							Re-build mode options
							<GuideLink chapter="part-group-settings" />
						</legend>
						<!-- Is rebuild??? -->
						<article
							class="flex flex-col mt-3 justify-between w-fit lg:items-center gap-2 lg:flex-row"
						>
							<Label for="isrebuild" class="text-sm md:text-lg lg:w-[200px]">Rebuild group</Label>

							<Checkbox
								id="isrebuild"
								class="size-5! ring-2 ring-primary **:size-5"
								checked={isRebuild}
								onCheckedChange={(val: any) => {
									if (val) {
										isRebuild = true;
									} else {
										isRebuild = false;
										cannotBeMainReason = false;
										invisibleInRebuild = false;
									}
								}}
							/>
						</article>

						<!-- Rebuild group that can never be the main reason; only available for rebuild groups -->
						<article
							class="flex flex-col mt-3 justify-between w-fit lg:items-center gap-2 lg:flex-row"
						>
							<Label
								for="cannotBeMainReason"
								class="text-sm md:text-lg whitespace-nowrap lg:min-w-[200px] {isRebuild
									? ''
									: 'text-muted-foreground'}">Cannot be reason</Label
							>

							<Checkbox
								id="cannotBeMainReason"
								class="size-5! ring-2 ring-primary **:size-5"
								disabled={!isRebuild || invisibleInRebuild}
								checked={isRebuild && cannotBeMainReason}
								onCheckedChange={(val: any) => {
									cannotBeMainReason = Boolean(val);
								}}
							/>
						</article>

						<!-- Invisible: written as other component in every rebuild with a main reason, never shown to the operator -->
						<article
							class="flex flex-col mt-3 justify-between w-fit lg:items-center gap-2 lg:flex-row"
						>
							<Label
								for="invisibleInRebuild"
								class="text-sm md:text-lg whitespace-nowrap lg:min-w-[200px] {isRebuild
									? ''
									: 'text-muted-foreground'}">Invisible</Label
							>

							<Checkbox
								id="invisibleInRebuild"
								class="size-5! ring-2 ring-primary **:size-5"
								disabled={!isRebuild}
								checked={isRebuild && invisibleInRebuild}
								onCheckedChange={(val: any) => {
									invisibleInRebuild = Boolean(val);
									// Locked on while invisible; turning invisible off leaves both checked.
									if (invisibleInRebuild) {
										cannotBeMainReason = true;
										hiddenInScrap = true;
									}
								}}
							/>
						</article>

						<!-- Sides (from the DMC) for which this group is hidden in rebuild mode -->
						<article class="flex flex-col mt-3 w-fit gap-2">
							<Label class="text-sm md:text-lg whitespace-nowrap">Hide in rebuild for:</Label>
							<div class="flex gap-4">
								{#each PART_SIDES as side (side)}
									<div class="flex items-center gap-1.5">
										<Checkbox
											id="hiddenInRebuild{side}"
											class="size-5! ring-2 ring-primary **:size-5"
											checked={hiddenInRebuild[side]}
											onCheckedChange={(val: any) => {
												hiddenInRebuild[side] = Boolean(val);
											}}
										/>
										<Label for="hiddenInRebuild{side}" class="text-sm md:text-lg">{side}</Label>
									</div>
								{/each}
							</div>
						</article>
					</fieldset>

					<fieldset class="rounded-md border-2 border-destructive px-3 pb-3">
						<legend class="px-2 text-sm text-destructive">Scrap mode options</legend>
						<!-- Hidden in scrap: operator does not see this group in scrap mode -->
						<article
							class="flex flex-col mt-3 justify-between w-fit lg:items-center gap-2 lg:flex-row"
						>
							<Label
								for="hiddenInScrap"
								class="text-sm md:text-lg whitespace-nowrap lg:min-w-[200px]"
								>Hide in scrap mode</Label
							>

							<Checkbox
								id="hiddenInScrap"
								class="size-5! ring-2 ring-primary **:size-5"
								disabled={isRebuild && invisibleInRebuild}
								checked={hiddenInScrap}
								onCheckedChange={(val: any) => {
									hiddenInScrap = Boolean(val);
								}}
							/>
						</article>
					</fieldset>
				</div>
				{#if hasCrossProjectPart}
					<!-- A group with a cross-project part number is shown only in quantity scrap. -->
					<div
						class="absolute inset-0 flex items-center justify-center rounded-md bg-background/70 p-4"
					>
						<p
							class="max-w-md rounded-md border border-border bg-card px-4 py-2 text-center text-sm text-foreground shadow-sm"
						>
							Re-build and scrap mode options do not apply: the group has part numbers of another
							project and is shown only in quantity scrap.
						</p>
					</div>
				{/if}
			</div>

			<!--  -->
			<!-- Photo (optional) -->
			<article class="flex flex-col mt-3 gap-2 lg:flex-row lg:items-start">
				<div class="flex items-center gap-2 lg:w-[200px]">
					<Label for="photo" class="text-sm md:text-lg"
						>Photo <span class="text-sm text-chart-info capitalize tracking-widest">[optional]</span
						></Label
					>
					<HelpTooltip label="Pravidlá pre fotku skupiny">
						<div class="space-y-2">
							<p class="font-semibold text-info">Fotka skupiny (nepovinná)</p>
							<ul class="list-disc pl-4 space-y-1">
								<li>Povolené formáty: <code>JPG</code>, <code>PNG</code>, <code>WEBP</code>.</li>
								<li>
									Obrázok sa pri výbere automaticky zmenší na max. <code>800 px</code> a uloží ako
									<code>WEBP</code>.
								</li>
								<li>Veľkosť po spracovaní nesmie presiahnuť <code>2 MB</code>.</li>
								<li>
									Fotka sa zobrazí operátorovi pri skupine na obrazovke skenovania, aby diel
									rozpoznal aj podľa obrázka.
								</li>
								<li>
									Pri úprave skupiny ju môžeš nahradiť novou alebo odstrániť tlačidlom
									<span class="text-destructive">X</span>. Ak nič nezmeníš, fotka ostane.
								</li>
							</ul>
						</div>
					</HelpTooltip>
				</div>
				<div class="flex flex-col gap-2 w-full">
					{#if shownPhotoUrl}
						<img
							src={shownPhotoUrl}
							alt="Part group preview"
							class="size-40 rounded-lg border border-border object-cover"
						/>
					{/if}
					<div class="flex gap-1 items-center">
						<Input
							type="file"
							id="photo"
							accept="image/jpeg,image/png,image/webp"
							class="inputNormalize"
							bind:ref={photoInput}
							onchange={onPhotoSelected}
						/>
						{#if photoFile || (idEditGroup && existingPhotoUrl && !removePhoto)}
							<Button
								type="button"
								title="Remove photo"
								size="icon"
								variant="ghost"
								class="flex text-destructive bg-destructive/10 hover:bg-destructive/50"
								onclick={() => {
									// Drop a freshly chosen file first; otherwise mark the saved photo for removal.
									if (photoFile) resetPhoto();
									else removePhoto = true;
								}}
							>
								<X />
							</Button>
						{/if}
					</div>
					{#if photoError}
						<p class="text-sm text-destructive">{photoError}</p>
					{/if}
				</div>
			</article>

			<!--  -->
			<!-- Qad component type-->
			<article class="border-t-2 pt-10 mt-4 border-green-500">
				<section class="flex flex-col w-full lg:items-center gap-1 lg:flex-row">
					<div class="flex items-center gap-2 lg:w-[200px]">
						<Label for="qad-item-type" class="text-sm md:text-lg">Qad identity</Label>
						<GuideLink chapter="qad-identity" />
					</div>

					<div class=" lg:flex gap-1 items-center justify-center">
						{#if hasCrossProjectPart}
							<!-- Shown empty: the saved value is cleared while a cross-project part number is in the list. -->
							<Combobox
								dataBox={filteredQadItems}
								value=""
								disabled
								width="sm"
								firstText="Select qad identity"
								id="qad-item-type"
							/>
						{:else}
							<Combobox
								dataBox={filteredQadItems}
								bind:value={qadSelectedItemType}
								reset={resetProjectCombo}
								width="sm"
								firstText="Select qad identity"
								id="qad-item-type"
							/>
						{/if}
						<Button
							type="button"
							title="Remove item"
							size="icon"
							variant="ghost"
							class={qadIdentityToSave.length > 0
								? 'flex text-destructive bg-destructive/10 hover:bg-destructive/50'
								: 'invisible'}
							onclick={() => (qadSelectedItemType = '')}
						>
							<X />
						</Button>
					</div>
				</section>
				{#if hasCrossProjectPart}
					<p class="mt-2 text-sm text-chart-warning lg:ml-[208px]">
						QAD identity is off: the group has part numbers of another project.
					</p>
				{/if}
				<p class="mt-2 text-sm text-chart-warning lg:ml-[208px]">
					Without a QAD identity, the part group is shown only in quantity scrap.
				</p>
			</article>

			<section class="flex *:flex-1 gap-6 mt-12">
				{#if idEditGroup}
					<Button
						variant="destructive"
						onclick={() => {
							clearEditForm();
							isFormOpen = false;
							selectedVproject = '';
						}}>Close Edit</Button
					>
				{:else}
					<Button type="button" variant="secondary" onclick={closeCreateForm}>Cancel</Button>
				{/if}
				<Button type="submit" disabled={isSubmitting}>
					{#if isSubmitting}
						<span>Submitting...</span>
					{:else}
						{idEditGroup ? 'Save' : 'Create group'}
					{/if}
				</Button>
			</section>
		</form>
	</section>

	<!-- List groups -->
	<section class="z-50">
		<NewGroupTable
			{groups}
			{groupsCount}
			{actor}
			headerText="Part groups"
			onpreview={(id) => (previewGroupId = id)}
		>
			{#snippet filters()}
				<!-- List filter: project (shared with the form, so locked while editing) + name search -->
				<div class="flex items-center gap-1">
					<MineFilter />
					<Combobox
						dataBox={usedProjectItems}
						bind:value={selectedVproject}
						disabled={isProjectLocked}
						width="xs"
						firstText="All projects"
						triggerClass="w-40! min-h-8! h-8! py-0! text-xs! bg-transparent border border-border/40! hover:bg-foreground/5 shadow-none"
					/>
					{#if selectedVproject && !isProjectLocked}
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
					<Input
						type="search"
						placeholder="Search name ..."
						class="inputNormalize h-8 w-40 text-xs!"
						value={nameSearch}
						oninput={(e) => onNameSearch(e.currentTarget.value)}
					/>
					{#if nameSearch}
						<Button
							type="button"
							title="Clear search"
							size="icon"
							variant="ghost"
							class="size-8 text-destructive bg-destructive/10 hover:bg-destructive/50"
							onclick={() => onNameSearch('')}
						>
							<X />
						</Button>
					{/if}
					<Button type="button" size="sm" class="h-8 text-xs" onclick={openCreateForm}>
						<Plus class="size-4" /> New part group
					</Button>
				</div>
			{/snippet}
		</NewGroupTable>
	</section>

	<section class="z-50">
		<Pagination {totalPages} />
	</section>

	<PartGroupPreview bind:groupId={previewGroupId} />
</main>
