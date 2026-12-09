<script lang="ts">
	import GroupPhoto from './GroupPhoto.svelte';
	import Input from '@/components/ui/input/input.svelte';
	import type { ScrapManager } from './ScrapManager.svelte';
	import { GRID_COLS_CLASS, GRID_MAX_W_CLASS, viewStore } from '@/stores/viewStore.svelte';
	import Label from '@/components/ui/label/label.svelte';
	import { Minus, Plus, Search, X } from '@lucide/svelte';
	import Button from '@/components/ui/button/button.svelte';
	import Combobox from '@/components/atoms/Combobox.svelte';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import { scrapCodeOptions } from './utils/scrapCodeOptions';

	const i18n = useI18n();

	let {
		scrapManager
	}: {
		scrapManager: ScrapManager;
	} = $props();

	const adjustQuantity = (row: (typeof scrapManager.scrapPayload)[number], num: number) => {
		const current = Number(row.quantity ?? 0);
		row.quantity = Math.max(0, current + num);
	};

	let lookupValue = $state('');
	let lookupInput = $state<HTMLInputElement | null>(null);

	const runLookup = () => {
		scrapManager.lookupPart(lookupValue);
		// Keep focus with the text selected so the next scan overwrites it.
		lookupInput?.focus();
		lookupInput?.select();
	};

	const clearLookup = () => {
		lookupValue = '';
		scrapManager.clearPartLookup();
		lookupInput?.focus();
	};

	// Reset of the page (or save) clears the manager's lookup; clear the input with it.
	$effect(() => {
		if (scrapManager.partLookupGroupIds === null && !scrapManager.partLookupNotFound) {
			lookupValue = '';
		}
	});
</script>

<div class="">
	<!-- <h2 class="text-2xl font-bold">Quantity scrap</h2> -->

	{#if scrapManager.scrapPayload.length === 0}
		<p class="text-muted-foreground">
			{i18n.t('qnt.noGroups')}
		</p>
	{:else}
		<!-- Part lookup -->
		<form
			class="mx-auto mt-6 mb-4 flex w-full max-w-2xl flex-col gap-2"
			onsubmit={(e) => {
				e.preventDefault();
				runLookup();
			}}
		>
			<div class="flex gap-2">
				<Input
					bind:ref={lookupInput}
					bind:value={lookupValue}
					placeholder={i18n.t('qnt.lookupPlaceholder')}
					autocomplete="off"
					aria-label={i18n.t('qnt.lookupPlaceholder')}
					class="inputNormalize h-12 transition-all text-2xl! text-center text-warning font-extrabold!"
				/>
				<Button
					type="submit"
					variant="secondary"
					size="icon"
					class="size-9 shrink-0 self-center text-muted-foreground"
					title={i18n.t('qnt.search')}
					aria-label={i18n.t('qnt.search')}><Search class="size-4" /></Button
				>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					class="size-9 shrink-0 self-center text-muted-foreground"
					title={i18n.t('qnt.clear')}
					aria-label={i18n.t('qnt.clear')}
					onclick={clearLookup}><X class="size-4" /></Button
				>
			</div>
			{#if scrapManager.partLookupNotFound}
				<p class="text-sm text-destructive">{i18n.t('qnt.lookupNotFound')}</p>
			{/if}
		</form>

		<div
			class="grid grid-cols-1 gap-4 mx-auto w-full {GRID_COLS_CLASS[
				viewStore.grid.qntScrap
			]} {GRID_MAX_W_CLASS[viewStore.grid.qntScrap]}"
		>
			{#each scrapManager.displayedQntRows as row (row.groupId)}
				{@const groupDef = scrapManager.scanData?.groups.find((g) => g.id === row.groupId)}
				{@const isRowComplete = scrapManager.isQntRowComplete(row)}
				{@const isRowStarted = scrapManager.isQntRowStarted(row)}
				<div
					class="flex justify-between gap-3 rounded-lg border p-1 shadow-xl drop-shadow-lg overflow-hidden h-full transition-colors {isRowComplete
						? 'bg-destructive'
						: isRowStarted
							? 'bg-warning'
							: 'bg-chart-3/10'}"
				>
					<div class="flex flex-col gap-2 min-w-0 flex-1">
						<section class="flex flex-col gap-2 min-w-0">
							<div class="min-w-0 text-wrap">
								<p class="truncate font-semibold" title={row.interfaceName}>{row.interfaceName}</p>
								<p class="text-sm text-muted-foreground">{row.groupName}</p>
							</div>

							<article class="gap-2 flex flex-col">
								<!--  -->
								<!-- Part number selection -->
								<div class="flex gap-1">
									<div class="flex-1 min-w-0 [&_[role=combobox]]:w-full!">
										<Combobox
											dataBox={groupDef?.materials.map((material) => ({
												id: material.material,
												name: `${material.material} ${material.description ? '-' : ''} ${material.description ?? ''}`
											})) ?? []}
											nameLabel="name"
											value={row.replacementPartMaterial === 'empty'
												? ''
												: (row.replacementPartMaterial ?? '')}
											onchange={(val) => scrapManager.setReplacementPart(row.groupId, val)}
											firstText={i18n.t('row.chooseCorrectPart')}
											searchPlaceholder={i18n.t('combobox.search')}
											emptyText={i18n.t('combobox.empty')}
											width="sm"
										/>
									</div>
									<Button
										type="button"
										title={i18n.t('row.removeItem')}
										aria-label={i18n.t('row.removeItem')}
										size="icon"
										variant="ghost"
										class={row.replacementPartMaterial && row.replacementPartMaterial !== 'empty' //replacement is selected PN for this mode (qnt-scrap)
											? 'flex shrink-0 text-destructive bg-chart-5 hover:bg-chart-5/90'
											: 'hidden'}
										onclick={() => scrapManager.setReplacementPart(row.groupId, 'empty')}
									>
										<X />
									</Button>
								</div>

								<!--  -->
								<!-- Scrap code selection -->
								<div class="flex gap-1">
									<div class="flex-1 min-w-0 [&_[role=combobox]]:w-full!">
										<Combobox
											dataBox={scrapCodeOptions(groupDef?.scrapCodes, i18n)}
											nameLabel="name"
											width="sm"
											value={row.selectedScrapCode?.toString() ?? ''}
											onchange={(val) => scrapManager.selectScrap(row.groupId, val)}
											firstText={i18n.t('row.chooseScrapReason')}
											searchPlaceholder={i18n.t('combobox.search')}
											emptyText={i18n.t('combobox.empty')}
										/>
									</div>

									<Button
										type="button"
										title={i18n.t('row.removeItem')}
										aria-label={i18n.t('row.removeItem')}
										size="icon"
										variant="ghost"
										class={row.selectedScrapCode
											? 'flex shrink-0 text-destructive bg-chart-5 hover:bg-chart-5/90'
											: 'hidden'}
										onclick={() => scrapManager.clearScrapRow(row.groupId)}
									>
										<X />
									</Button>
								</div>
							</article>
						</section>

						<!-- Input -->
						<article class="flex flex-wrap items-center gap-2">
							<Label class="flex shrink-0 items-center gap-2">
								<span class="text-lg">{i18n.t('qnt.quantity')}</span>
							</Label>

							<Input
								type="number"
								min="0"
								step="1"
								class="w-20 text-center text-xl! text-warning"
								bind:value={row.quantity}
								aria-label={i18n.t('qnt.quantityFor', { name: row.interfaceName })}
							/>
							<section class="flex items-center gap-6">
								<!-- +1 -1 -->
								<div class="flex items-center gap-1">
									<Button
										type="button"
										size="icon"
										class="rounded-lg"
										variant="secondary"
										onclick={() => adjustQuantity(row, -1)}
									>
										<Minus />
									</Button>
									<Button
										type="button"
										size="icon"
										class="rounded-lg"
										variant="default"
										onclick={() => adjustQuantity(row, 1)}
									>
										<Plus />
									</Button>
								</div>
								<!-- +10 -10 -->
								<div class="flex items-center gap-1">
									<Button
										type="button"
										size="icon"
										class="rounded-lg"
										variant="secondary"
										onclick={() => adjustQuantity(row, -10)}
									>
										<Minus class="size-8 stroke-3" />
									</Button>
									<Button
										type="button"
										size="icon"
										class="rounded-lg"
										variant="default"
										onclick={() => adjustQuantity(row, 10)}
									>
										<Plus class="size-8 stroke-3" />
									</Button>
								</div>

								<Button
									type="button"
									size="icon"
									class="rounded-lg"
									variant="destructive"
									onclick={() => (row.quantity = 0)}
								>
									<X />
								</Button>
							</section>
						</article>
					</div>

					<!-- Photo -->
					<div class="-z-30 w-40 max-sm:w-28 aspect-4/3 shrink-0 self-center">
						<GroupPhoto group={groupDef} />
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
