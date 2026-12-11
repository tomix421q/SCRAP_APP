<script lang="ts">
	import { ChevronsUpDownIcon, Group, LoaderCircle } from '@lucide/svelte';
	import Label from '@/components/ui/label/label.svelte';
	import Input from '@/components/ui/input/input.svelte';
	import Checkbox from '@/components/ui/checkbox/checkbox.svelte';
	import Separator from '@/components/ui/separator/separator.svelte';
	import { Badge } from '@/components/ui/badge';
	import HelpTooltip from '@/components/atoms/HelpTooltip.svelte';
	import OwnerBadge from '@/components/molecules/OwnerBadge.svelte';
	import { QAD_COMPONENTS_TYPES } from '@/utils/qadComponentsTypes';
	import { PART_SIDES } from '@/utils/partGroupVisibility';
	import { formatPartName } from '@/utils/partName';
	import { describeError } from '@/utils/describeError';
	import type { PartGroupPreview } from '@/utils/types/partGroupPreview';

	/**
	 * Read-only copy of the part group edit form. Loads the group itself from
	 * `GET /api/partgroup-preview/{id}`, so it can sit in a modal or under another detail.
	 */
	let { id }: { id: number } = $props();

	type LoadState =
		| { status: 'loading' }
		| { status: 'missing' }
		| { status: 'error'; message: string }
		| { status: 'ready'; preview: PartGroupPreview };

	let loaded = $state<LoadState>({ status: 'loading' });

	async function fetchPreview(groupId: number, signal: AbortSignal): Promise<LoadState> {
		try {
			const response = await fetch(`/api/partgroup-preview/${groupId}`, { signal });
			if (response.status === 404) return { status: 'missing' };
			if (!response.ok) return { status: 'error', message: `Loading failed (${response.status}).` };
			return { status: 'ready', preview: (await response.json()) as PartGroupPreview };
		} catch (err) {
			return { status: 'error', message: describeError(err) };
		}
	}

	$effect(() => {
		const controller = new AbortController();
		loaded = { status: 'loading' };
		fetchPreview(id, controller.signal).then((result) => {
			if (!controller.signal.aborted) loaded = result;
		});
		return () => controller.abort();
	});

	const EMPTY = '—';
	const orEmpty = (value: string | null | undefined) => value?.trim() || EMPTY;

	// Same shape as the form's Combobox read-only box, greyed out like a disabled trigger.
	const COMBO_BOX =
		'inline-flex items-center justify-between gap-2 rounded-md px-4 text-sm font-medium bg-secondary text-secondary-foreground shadow-xs max-sm:w-full text-md whitespace-break-spaces h-auto min-h-9 py-1.5 opacity-50';

	function qadText(qadIdentity: string | null): string {
		if (!qadIdentity?.trim()) return 'QNT only';
		const item = QAD_COMPONENTS_TYPES.find(
			(type) => `${type.itemType}__${type.project}-${type.description}` === qadIdentity
		);
		return item ? `[${item.itemType}] - ${item.project}_${item.description}` : qadIdentity;
	}

	function scrapText(code: string, description: string | null): string {
		return description ? `[${code}] - ${description}` : `[${code}]`;
	}

	function partText(part: PartGroupPreview['parts'][number]): string {
		return formatPartName({
			Material: part.material,
			Description: part.description,
			Side: part.side
		});
	}
</script>

<!-- A disabled stand-in of the form's Combobox: same box, same width, no list. -->
{#snippet fakeCombo(text: string, widthClass: string, id: string, badge?: string)}
	<div {id} aria-disabled="true" class="{COMBO_BOX} {widthClass}">
		<span class="min-w-0 flex-1 text-left">{text}</span>
		{#if badge}
			<Badge variant="chart-2" title="Project of this part number">{badge}</Badge>
		{:else}
			<ChevronsUpDownIcon class="ml-2 size-4 shrink-0 opacity-50" />
		{/if}
	</div>
{/snippet}

{#if loaded.status === 'loading'}
	<p class="flex items-center justify-center gap-2 py-16 text-muted-foreground" role="status">
		<LoaderCircle class="size-5 animate-spin" /> Loading part group...
	</p>
{:else if loaded.status === 'missing'}
	<p class="py-16 text-center text-muted-foreground" role="status">
		This part group no longer exists.
	</p>
{:else if loaded.status === 'error'}
	<p class="py-16 text-center text-destructive" role="alert">
		Could not load the part group. {loaded.message}
	</p>
{:else}
	{@const preview = loaded.preview}
	{@const hasCrossProjectPart = preview.parts.some((part) => part.isOtherProject)}
	<div class="formNormalize relative">
		<div class="absolute top-3 right-3 lg:top-5 lg:right-5">
			<OwnerBadge item={preview} />
		</div>
		<h1 class="mx-auto md:mb-6 text-2xl font-semibold tracking-wider flex items-center gap-2">
			<Group class="size-8 stroke-info" />Component group #{preview.id}
		</h1>

		<!-- Project -->
		<div class="md:flex gap-2 items-center mb-4">
			<article class="flex flex-col justify-between w-full lg:flex-row">
				<Label for="preview-vProject" class="text-sm md:text-lg">vProject</Label>
				<div class="flex items-center text-right gap-1">
					<div class="font-bold text-chart-1 flex flex-col text-xs">
						<span>{preview.parts.length} Part nums</span>
						<span>{preview.scrapCodes.length} Scrap codes</span>
					</div>
					{@render fakeCombo(orEmpty(preview.vProject), 'w-[370px]', 'preview-vProject')}
					<!-- Keeps the width of the form's clear button. -->
					<span class="size-9 shrink-0"></span>
				</div>
			</article>
		</div>

		<!-- Parts && Scrap codes -->
		<div class="flex flex-col gap-8 mb-4">
			<!-- parts -->
			<article class="flex flex-col gap-2 w-full">
				<ul
					class="flex flex-col gap-2 space-y-1 max-h-[520px] overscroll-y-auto overflow-auto w-full overflow-x-hidden"
				>
					{#each preview.parts.length > 0 ? preview.parts : [null] as part, index (index)}
						<li class="flex flex-col lg:flex-row justify-between">
							<Label
								for={`preview-part-slot-${index}`}
								class="text-sm md:text-lg flex flex-1 justify-between"
							>
								<span>vPart</span>
								<span class="text-sm text-chart-info capitalize">[{index + 1}]</span>
							</Label>
							<div class="flex gap-1 relative">
								{@render fakeCombo(
									part ? partText(part) : EMPTY,
									'w-[660px]',
									`preview-part-slot-${index}`,
									part?.isOtherProject ? part.project?.trim() || 'No project' : undefined
								)}
								<span class="size-9 shrink-0"></span>
							</div>
						</li>
					{/each}
				</ul>
			</article>

			<!-- scrap -->
			<article class="flex flex-col gap-2 w-full">
				<div class="flex justify-end">
					<span class="w-20 shrink-0 text-center text-xs leading-tight text-muted-foreground">
						Is other component?
					</span>
				</div>
				<ul
					class="flex flex-col gap-2 space-y-1 max-h-[520px] overscroll-y-auto overflow-auto w-full overflow-x-hidden"
				>
					{#each preview.scrapCodes.length > 0 ? preview.scrapCodes : [null] as scrap, index (index)}
						<li class="flex flex-col lg:flex-row justify-between">
							<Label
								for={`preview-scrap-slot-${index}`}
								class="text-sm md:text-lg flex flex-1 justify-between"
							>
								<span>vScrap</span>
								<span class="text-sm text-chart-info capitalize">[{index + 1}]</span>
							</Label>
							<div class="flex gap-1">
								{@render fakeCombo(
									scrap ? scrapText(scrap.code, scrap.description) : EMPTY,
									'w-[660px]',
									`preview-scrap-slot-${index}`
								)}
								<span class="size-9 shrink-0"></span>
								<span class="flex h-9 w-20 shrink-0 items-center justify-center">
									<Checkbox
										id={`preview-scrap-other-component-${index}`}
										aria-label="Is other component?"
										title="This code is written to the other part groups when this group is their cause."
										class="size-5! ring-2 ring-primary"
										disabled
										checked={scrap?.isOtherComponent ?? false}
									/>
								</span>
							</div>
						</li>
					{/each}
				</ul>
			</article>
		</div>
		<Separator />

		<!-- Group name && Interface name -->
		<div class="flex flex-col gap-8 mt-2">
			<article class="flex flex-col w-full lg:flex-row items-center max-sm:mb-2 gap-2">
				<Label for="preview-groupName" class="text-sm md:text-lg lg:w-[200px]">Group name</Label>
				<Input
					type="text"
					id="preview-groupName"
					value={orEmpty(preview.name)}
					class="inputNormalize text-lg! text-warning"
					disabled
				/>
			</article>
			<article class="flex flex-col w-full lg:flex-row items-center gap-2">
				<Label for="preview-interfaceName" class="text-sm md:text-lg lg:w-[200px]"
					>Interface name</Label
				>
				<Input
					type="text"
					id="preview-interfaceName"
					value={orEmpty(preview.interfaceName)}
					class="inputNormalize text-lg! text-warning"
					disabled
				/>
			</article>
		</div>

		<!-- Mode options: two bordered boxes, independent of each other -->
		<div class="relative mt-3">
			<div class="grid grid-cols-1 gap-3 md:grid-cols-2" inert={hasCrossProjectPart}>
				<fieldset class="rounded-md border-2 border-chart-warning px-3 pb-3">
					<legend class="px-2 text-sm text-chart-warning">Re-build mode options</legend>
					<article
						class="flex flex-col mt-3 justify-between w-fit lg:items-center gap-2 lg:flex-row"
					>
						<Label for="preview-isrebuild" class="text-sm md:text-lg lg:w-[200px]"
							>Rebuild group</Label
						>
						<Checkbox
							id="preview-isrebuild"
							class="size-5! ring-2 ring-primary **:size-5"
							disabled
							checked={preview.isRebuild}
						/>
					</article>

					<article
						class="flex flex-col mt-3 justify-between w-fit lg:items-center gap-2 lg:flex-row"
					>
						<Label
							for="preview-cannotBeMainReason"
							class="text-sm md:text-lg whitespace-nowrap lg:min-w-[200px] {preview.isRebuild
								? ''
								: 'text-muted-foreground'}">Cannot be reason</Label
						>
						<Checkbox
							id="preview-cannotBeMainReason"
							class="size-5! ring-2 ring-primary **:size-5"
							disabled
							checked={preview.isRebuild && preview.cannotBeMainReason}
						/>
					</article>

					<article
						class="flex flex-col mt-3 justify-between w-fit lg:items-center gap-2 lg:flex-row"
					>
						<Label
							for="preview-invisibleInRebuild"
							class="text-sm md:text-lg whitespace-nowrap lg:min-w-[200px] {preview.isRebuild
								? ''
								: 'text-muted-foreground'}">Invisible</Label
						>
						<Checkbox
							id="preview-invisibleInRebuild"
							class="size-5! ring-2 ring-primary **:size-5"
							disabled
							checked={preview.isRebuild && preview.invisibleInRebuild}
						/>
					</article>

					<article class="flex flex-col mt-3 w-fit gap-2">
						<Label class="text-sm md:text-lg whitespace-nowrap">Hide in rebuild for:</Label>
						<div class="flex gap-4">
							{#each PART_SIDES as side (side)}
								<div class="flex items-center gap-1.5">
									<Checkbox
										id="preview-hiddenInRebuild{side}"
										class="size-5! ring-2 ring-primary **:size-5"
										disabled
										checked={preview.hiddenInRebuild[side]}
									/>
									<Label for="preview-hiddenInRebuild{side}" class="text-sm md:text-lg"
										>{side}</Label
									>
								</div>
							{/each}
						</div>
					</article>
				</fieldset>

				<fieldset class="rounded-md border-2 border-destructive px-3 pb-3">
					<legend class="px-2 text-sm text-destructive">Scrap mode options</legend>
					<article
						class="flex flex-col mt-3 justify-between w-fit lg:items-center gap-2 lg:flex-row"
					>
						<Label
							for="preview-hiddenInScrap"
							class="text-sm md:text-lg whitespace-nowrap lg:min-w-[200px]"
							>Hide in scrap mode</Label
						>
						<Checkbox
							id="preview-hiddenInScrap"
							class="size-5! ring-2 ring-primary **:size-5"
							disabled
							checked={preview.hiddenInScrap}
						/>
					</article>
				</fieldset>
			</div>
			{#if hasCrossProjectPart}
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

		<!-- Photo -->
		<article class="flex flex-col mt-3 gap-2 lg:flex-row lg:items-start">
			<div class="flex items-center gap-2 lg:w-[200px]">
				<Label class="text-sm md:text-lg"
					>Photo <span class="text-sm text-chart-info capitalize tracking-widest">[optional]</span
					></Label
				>
				<HelpTooltip label="Photo of the group">
					<div class="space-y-2">
						<p class="font-semibold text-info">Group photo (optional)</p>
						<p>
							The operator sees it with the group on the scanning screen, to recognize the part by
							its picture.
						</p>
					</div>
				</HelpTooltip>
			</div>
			<div class="flex flex-col gap-2 w-full">
				{#if preview.photoVersion !== null}
					<img
						src={`/api/partgroup-photo/${preview.id}?v=${preview.photoVersion}`}
						alt="Part group preview"
						class="size-40 rounded-lg border border-border object-cover"
					/>
				{:else}
					<p class="text-muted-foreground">{EMPTY}</p>
				{/if}
			</div>
		</article>

		<!-- Qad component type -->
		<article class="border-t-2 pt-10 mt-4 border-chart-success!">
			<section class="flex flex-col w-full lg:items-center gap-1 lg:flex-row">
				<Label for="preview-qad-item-type" class="text-sm md:text-lg lg:w-[200px]"
					>Qad identity</Label
				>
				<div class="lg:flex gap-1 items-center justify-center">
					{@render fakeCombo(
						hasCrossProjectPart ? 'QNT only' : qadText(preview.qadIdentity),
						'w-[370px]',
						'preview-qad-item-type'
					)}
					<span class="size-9 shrink-0"></span>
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

		<!-- Labels holding the group -->
		<article class="flex flex-col gap-2 lg:flex-row lg:items-start">
			<Label class="text-sm md:text-lg lg:w-[200px]">Labels</Label>
			<ul class="flex flex-wrap gap-2">
				{#each preview.labels as label (label.id)}
					<li>
						<Badge variant="outline" title="Label code and its project">
							{label.code}
							<span class="text-muted-foreground">{orEmpty(label.vProject)}</span>
						</Badge>
					</li>
				{:else}
					<li class="text-muted-foreground">{EMPTY}</li>
				{/each}
			</ul>
		</article>
	</div>
{/if}
