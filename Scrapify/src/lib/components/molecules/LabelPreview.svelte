<script lang="ts">
	import { ChevronsUpDownIcon, QrCode } from '@lucide/svelte';
	import * as Dialog from '$lib/components/ui/dialog/index';
	import Button from '@/components/ui/button/button.svelte';
	import Input from '@/components/ui/input/input.svelte';
	import Label from '@/components/ui/label/label.svelte';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import OwnerBadge from '@/components/molecules/OwnerBadge.svelte';
	import LabelCodeHelp from '@/components/molecules/LabelCodeHelp.svelte';
	import type { OwnerWithName } from '@/utils/ownershipLabels';
	import type { LabelGroupsWithRelations } from '@/utils/types';

	/**
	 * Read-only copy of the label create/edit form: same order and headings, every field disabled.
	 * Open while `label` is set; comboboxes are shown in their read-only mode.
	 */
	let {
		label,
		onclose
	}: {
		label: (LabelGroupsWithRelations & { owners: OwnerWithName[] }) | undefined;
		onclose: () => void;
	} = $props();

	const EMPTY = '—';

	function groupText(name: string | null, interfaceName: string | null): string {
		const parts = [name?.trim(), interfaceName?.trim()].filter(Boolean);
		return parts.length > 0 ? parts.join(' · ') : EMPTY;
	}
</script>

<!-- The form's Combobox in its read-only mode, greyed out like a disabled trigger. -->
{#snippet readonlyCombo(text: string, id: string)}
	<Combobox readonlyText={text} {id} triggerClass="opacity-50">
		{#snippet trailing()}
			<ChevronsUpDownIcon class="ml-2 size-4 shrink-0 opacity-50" />
		{/snippet}
	</Combobox>
{/snippet}

<Dialog.Root
	open={label !== undefined}
	onOpenChange={(open) => {
		if (!open) onclose();
	}}
>
	<Dialog.Content class="cardNormalize max-h-[90vh] gap-0 p-0 sm:max-w-[840px]">
		{#if label}
			<div class="formNormalize relative">
				<div class="absolute top-3 right-12 lg:top-5">
					<OwnerBadge item={label} />
				</div>
				<Dialog.Title class="mx-auto lg:mb-5 font-semibold text-2xl flex items-center gap-2">
					<QrCode class="size-8 stroke-info" />Label group #{label.id}
				</Dialog.Title>
				<Dialog.Description class="sr-only">Read-only preview of the label</Dialog.Description>

				<!-- Label code -->
				<article class="flex flex-col w-full justify-between lg:items-center gap-2 lg:flex-row">
					<div class="flex items-center gap-2">
						<Label for="preview-label-code" class="text-sm md:text-lg">Label code</Label>
						<LabelCodeHelp />
					</div>
					<Input
						type="text"
						id="preview-label-code"
						value={label.code || EMPTY}
						disabled
						class="inputNormalize lg:w-[360px] mr-12 text-xl! text-warning tracking-widest"
					/>
				</article>

				<!-- Project -->
				<article class="flex flex-col w-full justify-between gap-2 lg:flex-row">
					<Label for="preview-label-project" class="text-sm md:text-lg"
						>Project <span class="text-sm text-chart-info capitalize tracking-widest">[filter]</span
						></Label
					>
					<div class="w-full justify-end flex gap-2">
						{@render readonlyCombo(label.vProject || EMPTY, 'preview-label-project')}
						<!-- Keeps the width of the form's clear button. -->
						<span class="size-9 shrink-0"></span>
					</div>
				</article>

				<!-- Part groups: name and UI name, not clickable -->
				<article class="flex flex-col gap-2 w-full">
					<ul
						class="flex flex-col gap-2 space-y-1 w-full max-h-[520px] overscroll-y-auto overflow-auto overflow-x-hidden"
					>
						{#each label.groups as group, index (group.id)}
							<li class="flex flex-col lg:flex-row gap-1 justify-between">
								<Label for={`preview-group-${group.id}`} class="text-sm md:text-lg"
									>Group <span class="text-sm text-chart-info capitalize tracking-widest my-auto"
										>[{index + 1}]</span
									></Label
								>
								<div class="flex gap-2">
									{@render readonlyCombo(
										groupText(group.name, group.interfaceName),
										`preview-group-${group.id}`
									)}
									<span class="size-9 shrink-0"></span>
								</div>
							</li>
						{:else}
							<li class="text-sm text-muted-foreground">{EMPTY}</li>
						{/each}
					</ul>
				</article>

				<section class="flex *:flex-1 gap-6 mt-12">
					<Button type="button" variant="secondary" onclick={onclose}>Close</Button>
				</section>
			</div>
		{/if}
	</Dialog.Content>
</Dialog.Root>
