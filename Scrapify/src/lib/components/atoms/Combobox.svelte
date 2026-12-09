<script lang="ts">
	import * as Command from '$lib/components/ui/command/index.js';
	import * as Popover from '$lib/components/ui/popover/index.js';
	import Button from '@/components/ui/button/button.svelte';
	import { CheckIcon, ChevronsUpDownIcon } from '@lucide/svelte';
	import { cn } from '@/components/ui/utils';
	import { tick, type Snippet } from 'svelte';

	type NameLabel = 'name' | 'codeName' | 'partnumSideColor' | 'nameAndHall';

	let {
		dataBox = [],
		value = $bindable(),
		reset = $bindable(false),
		id = '',
		nameLabel = 'name',
		width = 'sm',
		firstText = 'Select item',
		searchPlaceholder = 'Search ...',
		emptyText = 'Empty',
		disabled = false,
		triggerClass = '',
		readonlyText,
		trailing,
		onchange
	}: {
		/** Items of the list; optional only for the read-only mode (`readonlyText`). */
		dataBox?: any[];
		value?: string;
		reset?: boolean;
		id?: string;
		nameLabel?: NameLabel;
		width?: 'xs' | 'sm' | 'lg' | 'xl';
		firstText?: string;
		/** Placeholder of the search field in the open list. */
		searchPlaceholder?: string;
		/** Text shown when the search matches nothing. */
		emptyText?: string;
		/** Blocks opening the list; `firstText` can explain why (e.g. a missing parent choice). */
		disabled?: boolean;
		/** Extra classes for the trigger button, e.g. a lighter look in compact toolbars. */
		triggerClass?: string;
		/** Shows this text in a box of the trigger's size that cannot be opened, instead of the list. */
		readonlyText?: string;
		/** Content at the right end of the trigger or read-only box, e.g. a badge. */
		trailing?: Snippet;
		onchange?: (val: string) => void;
	} = $props();

	const WIDTH_CLASSES = {
		xs: 'w-[300px]',
		sm: 'w-[370px]',
		lg: 'w-[430px]',
		xl: 'w-[660px]'
	} as const;

	let open = $state(false);
	// let editMode = $state(false);
	let triggerRef = $state<HTMLButtonElement>(null!);

	// LABEL TEXT
	const selectedLabel = $derived.by<string | undefined>(() => {
		if (!value) return undefined;
		const foundItem = dataBox?.find(
			(f: { id: number | string }) => f.id.toString() === value!.toString()
		);
		if (!foundItem) return undefined;

		if (foundItem.name && foundItem.project?.hall) {
			return `${foundItem.name} - ${foundItem.hall.name}`;
		}
		if (foundItem.name && foundItem.code) {
			return `${foundItem.code} - ${foundItem.name}`;
		}
		if (foundItem.partNumber) {
			return `${foundItem.partNumber} - ${foundItem.side}`;
		}
		if (foundItem.name) {
			return foundItem.name;
		}
		return undefined;
	});

	let shownLabel = $derived(readonlyText ?? selectedLabel);
	let changeCss = $derived<boolean>(!!shownLabel && shownLabel.length > 30);
	// Shared by the trigger and the read-only box so both always have the same size.
	let sizeClass = $derived(
		`max-sm:w-full text-md whitespace-break-spaces h-auto min-h-9 py-1.5 ${changeCss ? 'lg:text-sm' : ''} ${WIDTH_CLASSES[width]}`
	);

	function closeAndFocusTrigger() {
		open = false;
		tick().then(() => {
			triggerRef?.focus();
		});
	}

	// SEARCH
	function getItemSearchText(item: any): string {
		// An item may provide its own search text, e.g. to match words not shown in its label.
		if (typeof item.searchText === 'string' && item.searchText) return item.searchText;
		if (item.code && item.name) return `${item.code} ${item.name}`;
		if (item.partNumber) return `${item.partNumber} ${item.side ?? ''}`;
		return String(item.name ?? item.id);
	}

	// RESET
	$effect(() => {
		if (reset) {
			value = '';
			onchange?.('');
			reset = false;
		}

		// if ($isEditing && !editMode) {
		// 	editMode = true;
		// 	value = '';
		// 	onchange?.('');
		// }

		// if (!$isEditing) {
		// 	editMode = false;
		// }
	});
</script>

<div class="max-sm:w-full">
	{#if readonlyText !== undefined}
		<!-- Same look as the trigger (Button secondary), without the list. -->
		<div
			{id}
			class={cn(
				'inline-flex items-center justify-between gap-2 rounded-md px-4 text-sm font-medium bg-secondary text-secondary-foreground shadow-xs',
				sizeClass,
				triggerClass
			)}
		>
			<span class="min-w-0 flex-1 text-left">{readonlyText}</span>
			{@render trailing?.()}
		</div>
	{:else}
		<Popover.Root bind:open>
			<Popover.Trigger bind:ref={triggerRef}>
				{#snippet child({ props })}
					<Button
						{...props}
						{id}
						{disabled}
						variant="secondary"
						role="combobox"
						aria-expanded={open}
						class="justify-between {sizeClass} {triggerClass}"
					>
						<span class="min-w-0 flex-1 text-left">{selectedLabel || firstText}</span>
						{@render trailing?.()}
						<ChevronsUpDownIcon class="ml-2 size-4 shrink-0 opacity-50" />
					</Button>
				{/snippet}
			</Popover.Trigger>

			<!-- Same width as the trigger, also when a parent stretches it (e.g. `[&_[role=combobox]]:w-full!`). -->
			<Popover.Content class="w-(--bits-floating-anchor-width) p-0 border-primary">
				<Command.Root>
					<Command.Input placeholder={searchPlaceholder} class="h-4! inputNormalize" />

					<Command.List class="mt-2">
						<Command.Empty>{emptyText}</Command.Empty>
						<Command.Group>
							{#each dataBox as item (item.id)}
								<Command.Item
									class="hover:bg-primary/20! [content-visibility:auto]! [contain-intrinsic-size:36px]! transition-none! hover:transition-none!"
									value={getItemSearchText(item)}
									onSelect={() => {
										const selectedId = item.id.toString();
										value = selectedId;
										onchange?.(selectedId);
										closeAndFocusTrigger();
									}}
								>
									<CheckIcon
										class={cn(
											'mr-2 size-4 shrink-0',
											value === item.id.toString() ? 'text-chart-success' : 'text-transparent'
										)}
									/>
									<!-- min-w-0 + wrapping keeps long labels (e.g. translated reasons) inside the list. -->
									<div class="cursor-pointer min-w-0 flex-1 whitespace-normal break-words">
										{@render labelText(item)}
									</div>
								</Command.Item>
							{/each}
						</Command.Group>
					</Command.List>
				</Command.Root>
			</Popover.Content>
		</Popover.Root>
	{/if}
</div>

{#snippet labelText(item: any)}
	{#if nameLabel === 'name'}
		<span>{item.name}</span>
	{:else if nameLabel === 'codeName'}
		<span>{item.code + ' - ' + item.name}</span>
	{:else if nameLabel === 'partnumSideColor'}
		<span>{item.partNumber + ' - ' + item.side}</span>
	{:else if nameLabel === 'nameAndHall'}
		<span>{item.name + ' - ' + item.hall.name}</span>
	{/if}
{/snippet}
