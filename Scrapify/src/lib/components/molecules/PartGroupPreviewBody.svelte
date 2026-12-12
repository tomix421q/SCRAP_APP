<script lang="ts">
	import { Group, LoaderCircle } from '@lucide/svelte';
	import Label from '@/components/ui/label/label.svelte';
	import Checkbox from '@/components/ui/checkbox/checkbox.svelte';
	import Separator from '@/components/ui/separator/separator.svelte';
	import { Badge } from '@/components/ui/badge';
	import HelpTooltip from '@/components/atoms/HelpTooltip.svelte';
	import GuideLink from '@/components/molecules/GuideLink.svelte';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import OwnerBadge from '@/components/molecules/OwnerBadge.svelte';
	import { QAD_COMPONENTS_TYPES } from '@/utils/qadComponentsTypes';
	import { PART_SIDES } from '@/utils/partGroupVisibility';
	import { formatPartName } from '@/utils/partName';
	import { describeError } from '@/utils/describeError';
	import type { PartGroupPreview } from '@/utils/types/partGroupPreview';

	/**
	 * Read-only view of a part group, in the order of the edit form. Loads the group itself from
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

	// Label column on the left, value on the right; stacks on small screens.
	const ROW = 'grid gap-2 lg:grid-cols-[200px_1fr] lg:gap-x-6';
	const ROW_LABEL = 'text-sm text-muted-foreground lg:pt-2';
	// A read-only value: quiet surface, full-contrast text, nothing that suggests a dropdown.
	const VALUE = 'w-full bg-muted/40 shadow-none';
	const CHECKBOX = 'size-5! ring-1 ring-primary/60';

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

<!-- The form's Combobox in its read-only mode, stretched to the value column. -->
{#snippet value(
	text: string,
	id: string,
	badge?: { text: string; title: string; variant: 'chart-2' | 'chart-warning' }
)}
	<div class="min-w-0 flex-1 *:w-full">
		<Combobox readonlyText={text} {id} width="xl" triggerClass={VALUE}>
			{#snippet trailing()}
				{#if badge}
					<Badge variant={badge.variant} title={badge.title}>{badge.text}</Badge>
				{/if}
			{/snippet}
		</Combobox>
	</div>
{/snippet}

{#snippet sectionLabel(text: string, count: number)}
	<p class="{ROW_LABEL} flex items-baseline gap-2">
		{text}
		<span class="text-xs tabular-nums text-chart-info">{count}</span>
	</p>
{/snippet}

{#snippet checkboxRow(id: string, text: string, checked: boolean, muted = false)}
	<div class="flex items-center gap-3">
		<Checkbox {id} class={CHECKBOX} disabled {checked} />
		<Label for={id} class="text-sm {muted ? 'text-muted-foreground' : ''}">{text}</Label>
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
	<div class="flex flex-col gap-8 lg:min-w-2xl">
		<header class="flex flex-wrap items-center justify-between gap-3 pr-8">
			<h2 class="flex min-w-0 items-center gap-3 text-xl font-semibold tracking-tight">
				<Group class="size-6 shrink-0 stroke-info" />
				<span class="min-w-0 break-words text-warning">{orEmpty(preview.name)}</span>
				<span class="shrink-0 text-base font-normal text-muted-foreground tabular-nums"
					>#{preview.id}</span
				>
			</h2>
			<OwnerBadge item={preview} />
		</header>

		<!-- Project, part numbers, scrap codes -->
		<section class="flex flex-col gap-6">
			<div class={ROW}>
				<Label for="preview-vProject" class={ROW_LABEL}>vProject</Label>
				{@render value(orEmpty(preview.vProject), 'preview-vProject')}
			</div>

			<div class={ROW}>
				{@render sectionLabel('Part numbers', preview.parts.length)}
				<ol class="flex flex-col gap-1.5">
					{#each preview.parts as part, index (index)}
						<li class="flex items-center gap-3">
							<span class="w-6 shrink-0 text-right text-xs tabular-nums text-muted-foreground"
								>{index + 1}</span
							>
							{@render value(
								partText(part),
								`preview-part-slot-${index}`,
								part.isOtherProject
									? {
											text: part.project?.trim() || 'No project',
											title: 'Project of this part number',
											variant: 'chart-2'
										}
									: undefined
							)}
						</li>
					{:else}
						<li class="text-sm text-muted-foreground lg:pt-2">{EMPTY}</li>
					{/each}
				</ol>
			</div>

			<div class={ROW}>
				{@render sectionLabel('Scrap codes', preview.scrapCodes.length)}
				<ol class="flex flex-col gap-1.5">
					{#each preview.scrapCodes as scrap, index (index)}
						<li class="flex items-center gap-3">
							<span class="w-6 shrink-0 text-right text-xs tabular-nums text-muted-foreground"
								>{index + 1}</span
							>
							{@render value(
								scrapText(scrap.code, scrap.description),
								`preview-scrap-slot-${index}`,
								scrap.isOtherComponent
									? {
											text: 'Other component',
											title:
												'This code is written to the other part groups when this group is their cause.',
											variant: 'chart-warning'
										}
									: undefined
							)}
						</li>
					{:else}
						<li class="text-sm text-muted-foreground lg:pt-2">{EMPTY}</li>
					{/each}
				</ol>
			</div>
		</section>

		<Separator />

		<!-- Interface name (the group name is the heading) -->
		<section class="flex flex-col gap-4">
			<div class={ROW}>
				<Label for="preview-interfaceName" class={ROW_LABEL}>Interface name</Label>
				<p id="preview-interfaceName" class="text-lg text-warning lg:pt-1">
					{orEmpty(preview.interfaceName)}
				</p>
			</div>
		</section>

		<!-- Mode options: independent of each other -->
		<section class="relative">
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2" inert={hasCrossProjectPart}>
				<fieldset class="flex flex-col gap-3 rounded-lg border border-chart-warning/40! p-4 pt-2">
					<legend class="flex items-center gap-2 px-2 text-sm text-chart-warning">
						Re-build mode options
						<GuideLink chapter="part-group-settings" />
					</legend>
					{@render checkboxRow('preview-isrebuild', 'Rebuild group', preview.isRebuild)}
					{@render checkboxRow(
						'preview-cannotBeMainReason',
						'Cannot be reason',
						preview.isRebuild && preview.cannotBeMainReason,
						!preview.isRebuild
					)}
					{@render checkboxRow(
						'preview-invisibleInRebuild',
						'Invisible',
						preview.isRebuild && preview.invisibleInRebuild,
						!preview.isRebuild
					)}
					<div class="flex flex-col gap-2">
						<p class="text-sm text-muted-foreground">Hide in rebuild for</p>
						<div class="flex gap-5">
							{#each PART_SIDES as side (side)}
								{@render checkboxRow(
									`preview-hiddenInRebuild${side}`,
									side,
									preview.hiddenInRebuild[side]
								)}
							{/each}
						</div>
					</div>
				</fieldset>

				<fieldset class="flex flex-col gap-3 rounded-lg border border-destructive/40! p-4 pt-2">
					<legend class="px-2 text-sm text-destructive">Scrap mode options</legend>
					{@render checkboxRow(
						'preview-hiddenInScrap',
						'Hide in scrap mode',
						preview.hiddenInScrap
					)}
				</fieldset>
			</div>
			{#if hasCrossProjectPart}
				<div
					class="absolute inset-0 flex items-center justify-center rounded-lg bg-background/70 p-4"
				>
					<p class="max-w-md rounded-md bg-card px-4 py-2 text-center text-sm shadow-sm">
						Re-build and scrap mode options do not apply: the group has part numbers of another
						project and is shown only in quantity scrap.
					</p>
				</div>
			{/if}
		</section>

		<!-- Photo, QAD identity, labels -->
		<section class="flex flex-col gap-6">
			<div class={ROW}>
				<div class="flex items-center gap-2 lg:items-start">
					<p class={ROW_LABEL}>Photo</p>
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
				{#if preview.photoVersion !== null}
					<img
						src={`/api/partgroup-photo/${preview.id}?v=${preview.photoVersion}`}
						alt="Part group"
						class="size-40 rounded-lg object-cover"
					/>
				{:else}
					<p class="text-sm text-muted-foreground lg:pt-2">{EMPTY}</p>
				{/if}
			</div>

			<div class={ROW}>
				<div class="flex items-start gap-2">
					<Label for="preview-qad-item-type" class={ROW_LABEL}>Qad identity</Label>
					<GuideLink chapter="qad-identity" class="lg:pt-2" />
				</div>
				<div class="flex flex-col gap-1.5">
					{@render value(
						hasCrossProjectPart ? 'QNT only' : qadText(preview.qadIdentity),
						'preview-qad-item-type'
					)}
					{#if hasCrossProjectPart}
						<p class="text-sm text-chart-warning">
							QAD identity is off: the group has part numbers of another project.
						</p>
					{/if}
					<p class="text-sm text-muted-foreground">
						Without a QAD identity, the part group is shown only in quantity scrap.
					</p>
				</div>
			</div>

			<div class={ROW}>
				{@render sectionLabel('Labels', preview.labels.length)}
				<ul class="flex flex-wrap gap-2 lg:pt-1.5">
					{#each preview.labels as label (label.id)}
						<li>
							<Badge variant="outline" title="Label code and its project">
								{label.code}
								<span class="text-muted-foreground">{orEmpty(label.vProject)}</span>
							</Badge>
						</li>
					{:else}
						<li class="text-sm text-muted-foreground">{EMPTY}</li>
					{/each}
				</ul>
			</div>
		</section>
	</div>
{/if}
