<script lang="ts">
	import { QrCode } from '@lucide/svelte';
	import * as Dialog from '$lib/components/ui/dialog/index';
	import Button from '@/components/ui/button/button.svelte';
	import Input from '@/components/ui/input/input.svelte';
	import Label from '@/components/ui/label/label.svelte';
	import OwnerBadge from '@/components/molecules/OwnerBadge.svelte';
	import type { OwnerWithName } from '@/utils/ownershipLabels';
	import type { LabelGroupsWithRelations } from '@/utils/types';

	/**
	 * Read-only copy of the label create/edit form: same order and headings, every field disabled.
	 * Comboboxes are shown as plain disabled inputs holding the value.
	 */
	let {
		label,
		open = $bindable(false)
	}: {
		label: (LabelGroupsWithRelations & { owners: OwnerWithName[] }) | undefined;
		open?: boolean;
	} = $props();

	const EMPTY = '—';
	const fieldClass = 'inputNormalize disabled:opacity-100 text-foreground';
</script>

<Dialog.Root bind:open>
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
					<Label for="preview-label-code" class="text-sm md:text-lg">Label code</Label>
					<Input
						type="text"
						id="preview-label-code"
						value={label.code || EMPTY}
						disabled
						class="{fieldClass} lg:w-[360px] mr-12 text-xl! text-warning tracking-widest"
					/>
				</article>

				<!-- Project -->
				<article class="flex flex-col w-full justify-between gap-2 lg:flex-row">
					<Label for="preview-label-project" class="text-sm md:text-lg">Project</Label>
					<div class="w-full justify-end flex gap-2">
						<Input
							type="text"
							id="preview-label-project"
							value={label.vProject || EMPTY}
							disabled
							class="{fieldClass} lg:w-[360px]"
						/>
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
									<Input
										type="text"
										id={`preview-group-${group.id}`}
										value={group.name || EMPTY}
										title="Name"
										disabled
										class="{fieldClass} lg:w-[200px]"
									/>
									<Input
										type="text"
										value={group.interfaceName || EMPTY}
										title="UI name"
										aria-label="UI name"
										disabled
										class="{fieldClass} lg:w-[200px]"
									/>
								</div>
							</li>
						{:else}
							<li class="text-sm text-muted-foreground">{EMPTY}</li>
						{/each}
					</ul>
				</article>

				<section class="flex *:flex-1 gap-6 mt-12">
					<Dialog.Close>
						{#snippet child({ props })}
							<Button {...props} variant="secondary">Close</Button>
						{/snippet}
					</Dialog.Close>
				</section>
			</div>
		{/if}
	</Dialog.Content>
</Dialog.Root>
