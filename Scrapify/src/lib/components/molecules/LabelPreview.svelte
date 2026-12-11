<script lang="ts">
	import { QrCode } from '@lucide/svelte';
	import * as Dialog from '$lib/components/ui/dialog/index';
	import Button from '@/components/ui/button/button.svelte';
	import Label from '@/components/ui/label/label.svelte';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import OwnerBadge from '@/components/molecules/OwnerBadge.svelte';
	import LabelCodeHelp from '@/components/molecules/LabelCodeHelp.svelte';
	import type { OwnerWithName } from '@/utils/ownershipLabels';
	import type { LabelGroupsWithRelations } from '@/utils/types';

	/**
	 * Read-only view of a label, in the order of the edit form, styled like the part group preview.
	 * Open while `label` is set.
	 */
	let {
		label,
		onclose
	}: {
		label: (LabelGroupsWithRelations & { owners: OwnerWithName[] }) | undefined;
		onclose: () => void;
	} = $props();

	const EMPTY = '—';

	// Label column on the left, value on the right; stacks on small screens.
	const ROW = 'grid gap-2 lg:grid-cols-[200px_1fr] lg:gap-x-6';
	const ROW_LABEL = 'text-sm text-muted-foreground lg:pt-2';
	// A read-only value: quiet surface, full-contrast text, nothing that suggests a dropdown.
	const VALUE = 'w-full bg-muted/40 shadow-none';

	function groupText(name: string | null, interfaceName: string | null): string {
		const parts = [name?.trim(), interfaceName?.trim()].filter(Boolean);
		return parts.length > 0 ? parts.join(' · ') : EMPTY;
	}
</script>

<!-- The form's Combobox in its read-only mode, stretched to the value column. -->
{#snippet value(text: string, id: string)}
	<div class="min-w-0 flex-1 *:w-full">
		<Combobox readonlyText={text} {id} width="xl" triggerClass={VALUE} />
	</div>
{/snippet}

<Dialog.Root
	open={label !== undefined}
	onOpenChange={(open) => {
		if (!open) onclose();
	}}
>
	<Dialog.Content class="cardNormalize max-h-[92vh] overflow-y-auto sm:max-w-3xl">
		<Dialog.Description class="sr-only">Read-only preview of the label</Dialog.Description>
		{#if label}
			<div class="flex flex-col gap-8">
				<header class="flex flex-wrap items-center gap-3 pr-8">
					<Dialog.Title
						class="flex min-w-0 items-center gap-3 text-xl font-semibold tracking-tight"
					>
						<QrCode class="size-6 shrink-0 stroke-info" />
						<span class="min-w-0 break-all tracking-widest text-warning">{label.code || EMPTY}</span
						>
						<span class="shrink-0 text-base font-normal text-muted-foreground tabular-nums"
							>#{label.id}</span
						>
					</Dialog.Title>
					<LabelCodeHelp />
					<div class="ml-auto"><OwnerBadge item={label} /></div>
				</header>

				<section class="flex flex-col gap-6">
					<div class={ROW}>
						<Label for="preview-label-project" class={ROW_LABEL}>Project</Label>
						{@render value(label.vProject || EMPTY, 'preview-label-project')}
					</div>

					<!-- Part groups: name and UI name, not clickable -->
					<div class={ROW}>
						<p class="{ROW_LABEL} flex items-baseline gap-2">
							Part groups
							<span class="text-xs tabular-nums text-chart-info">{label.groups.length}</span>
						</p>
						<ol class="flex flex-col gap-1.5">
							{#each label.groups as group, index (group.id)}
								<li class="flex items-center gap-3">
									<span class="w-6 shrink-0 text-right text-xs tabular-nums text-muted-foreground"
										>{index + 1}</span
									>
									{@render value(
										groupText(group.name, group.interfaceName),
										`preview-group-${group.id}`
									)}
								</li>
							{:else}
								<li class="text-sm text-muted-foreground lg:pt-2">{EMPTY}</li>
							{/each}
						</ol>
					</div>
				</section>
			</div>
		{/if}
		<Dialog.Footer>
			<Button type="button" variant="secondary" onclick={onclose}>Close</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
