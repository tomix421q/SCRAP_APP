<script lang="ts">
	import type { Snippet } from 'svelte';
	import Button from '@/components/ui/button/button.svelte';
	import * as Table from '@/components/ui/table';
	import type { PartGroupDeleteImpact, PartGroupWithRelations } from '@/utils/types';
	import { Eye, Info, SquarePenIcon } from '@lucide/svelte';
	import * as HoverCard from '$lib/components/ui/hover-card/index.js';
	import EditDeleteBtns from '../../molecules/DeleteBtn.svelte';
	import ItemOwnershipActions from '../../molecules/ItemOwnershipActions.svelte';
	import LockedItemName from '../../molecules/LockedItemName.svelte';
	import { editPartGroupData } from '@/stores/stores';
	import { PART_SIDES } from '@/utils/partGroupVisibility';
	import type { ItemActor } from '@/utils/adminAccess';
	import { ownedItemTitle, type OwnerWithName } from '@/utils/ownershipLabels';

	let {
		groups,
		headerText,
		groupsCount,
		actor,
		filters,
		onpreview
	}: {
		groups: (PartGroupWithRelations & {
			deleteImpact: PartGroupDeleteImpact;
			owners: OwnerWithName[];
		})[];
		headerText?: string;
		groupsCount?: number;
		/** The signed-in user; owner and lock buttons depend on it. */
		actor: ItemActor | null;
		/** Optional compact filter controls rendered in the header row. */
		filters?: Snippet;
		/** Opens the read-only preview of the part group with this id. */
		onpreview: (id: number) => void;
	} = $props();

	function handleEditPartGroupRec(item: PartGroupWithRelations) {
		editPartGroupData.set(item);
		window.scrollTo({ top: 0, behavior: 'instant' });
	}

	/** Sides hidden in rebuild, e.g. "FR, RR", or "–" when none. */
	function hiddenSides(item: PartGroupWithRelations): string {
		const sides = PART_SIDES.filter((side) => item[`hiddenInRebuild${side}`]);
		return sides.length > 0 ? sides.join(', ') : '–';
	}
</script>

<main>
	<div class="text-sm my-10 listNormalize">
		<div class="mb-2 space-y-2 md:flex w-full items-center justify-between gap-4">
			<p class=" tracking-widest space-x-1">
				<span>Total: </span><span class="font-bold text-chart-3 text-xl"
					>{groupsCount ? groupsCount : '0'}</span
				>
			</p>
			{@render filters?.()}
			<h2 class="lg:text-lg tracking-widest font-bold">{headerText}</h2>
		</div>
		<article class="overflow-x-auto">
			<Table.Root class="lg:table-fixed w-full min-w-[1100px]">
				<Table.Header>
					<Table.Row class="bg-chart-4/40 *:text-chart-1 *:border">
						<Table.Head class="w-16">ID</Table.Head>
						<!-- The name column takes the remaining width (no fixed w-*); the rest are sized to content. -->
						<Table.Head>Name <span class="text-muted-foreground">/ UI name</span></Table.Head>
						<Table.Head class="w-24">Project</Table.Head>

						<Table.Head class="w-20">Parts</Table.Head>
						<Table.Head class="w-28">Scrap codes</Table.Head>
						<Table.Head class="w-24" title="Qad identity">Qad ident.</Table.Head>
						<Table.Head class="w-36">Rebuild g.</Table.Head>
						<Table.Head class="w-36">Hidden in scrap</Table.Head>
						<Table.Head class="w-40">Hidden in rebuild</Table.Head>

						<Table.Head class="w-48 text-center">Actions</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body class="">
					{#each groups as item (item.id)}
						{@const impact = item.deleteImpact}
						{@const inLabels = impact.labels.length > 0}
						<Table.Row class="*:border *:truncate">
							<Table.Cell class="">{item.id}</Table.Cell>
							<!-- Name over UI name, as the scrap records list stacks part group and project. -->
							<Table.Cell title={ownedItemTitle(item, `${item.name} · UI: ${item.interfaceName}`)}>
								<button
									type="button"
									class="group block w-full cursor-pointer rounded-md px-1 py-0.5 -mx-1 text-left transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
									onclick={() => onpreview(item.id)}
								>
									<!-- Faint dotted underline: the name opens the preview. -->
									<div
										class="font-medium leading-normal text-primary underline decoration-dotted decoration-primary/40 underline-offset-2 group-hover:decoration-solid group-hover:decoration-primary"
									>
										<LockedItemName {item} name={item.name} />
									</div>
									<div class="truncate text-[11px] leading-tight text-muted-foreground">
										{item.interfaceName}
									</div>
								</button>
							</Table.Cell>
							<Table.Cell class="">{item.vProject}</Table.Cell>

							<!--  -->
							<!-- Parts -->
							<Table.Cell class=""
								><p class="flex gap-2">
									{item.materials.length}
									{#if item.materials.length > 0}
										<HoverCard.Root>
											<HoverCard.Trigger>
												<Info
													class="size-5 text-muted-foreground hover:cursor-pointer"
												/></HoverCard.Trigger
											>
											<HoverCard.Content class="p-2 flex flex-col flex-1 w-max">
												{#each item.materials as part (part.material)}
													<ul>
														<li
															class="flex gap-4 hover:bg-background p-2 justify-between rounded-lg"
														>
															<!-- <p class="">
															<span class="text-muted-foreground">ID:</span>{material.material}
														</p> -->
															<p>
																<span class="text-muted-foreground">PART_NUMBER:</span
																>{part.material}
															</p>
														</li>
													</ul>
												{/each}
											</HoverCard.Content>
										</HoverCard.Root>
									{/if}
								</p></Table.Cell
							>
							<!--  -->
							<!-- Scrap codes -->
							<Table.Cell class=""
								><p class="flex gap-2">
									{item.scrapCodes.length}
									{#if item.scrapCodes.length > 0}
										<HoverCard.Root>
											<HoverCard.Trigger>
												<Info
													class="size-5 text-muted-foreground hover:cursor-pointer"
												/></HoverCard.Trigger
											>
											<HoverCard.Content class="w-max p-2 flex flex-col">
												{#each item.scrapCodes as scrapC (scrapC.id)}
													<ul>
														<li class="flex gap-4 hover:bg-background p-2 rounded-lg">
															<p>
																<span class="text-muted-foreground">CODE:</span>{scrapC.code}
															</p>
															<p>
																<span class="text-muted-foreground">DESCRIPTION:</span
																>{scrapC.description}
															</p>
														</li>
													</ul>
												{/each}
											</HoverCard.Content>
										</HoverCard.Root>
									{/if}
								</p></Table.Cell
							>
							<Table.Cell class="">
								{item.qadIdentity?.slice(0, 1)}
								{#if !item.qadIdentity?.trim()}
									<span class="text-xs text-chart-warning" title="Shown only in quantity scrap"
										>QNT only</span
									>
								{/if}
							</Table.Cell>
							<Table.Cell class="">
								{item.isRebuild}
								{#if item.invisibleInRebuild}
									<span
										class="text-xs text-chart-warning"
										title="Never shown to the operator; always written as other component in rebuild"
										>Invisible</span
									>
								{/if}
							</Table.Cell>
							<Table.Cell class="">{item.hiddenInScrap}</Table.Cell>
							<Table.Cell class="">{hiddenSides(item)}</Table.Cell>

							<Table.Cell class="">
								<div class="flex items-center justify-center gap-1">
									<!-- Read-only preview, first button and open to every role. -->
									<Button
										onclick={() => onpreview(item.id)}
										variant="ghost"
										size="icon"
										title="Preview"
										aria-label="Preview"
										class="text-info hover:text-info"><Eye class="size-5!" /></Button
									>
									<ItemOwnershipActions {actor} {item} manageAction="managePartGroups">
										{#snippet manage()}
											<Button
												onclick={() => handleEditPartGroupRec(item)}
												variant="ghost"
												size="icon"
												title="Edit"
												class="text-chart-warning hover:text-chart-warning"
												><SquarePenIcon class="size-5!" /></Button
											>
											{#snippet deleteWarning()}
												{#if inLabels}
													<p class="font-semibold text-destructive">
														Part group is in {impact.labels.length === 1 ? 'label' : 'labels'}
														{impact.labels.map((label) => label.code).join(', ')}.
													</p>
													<p class="text-muted-foreground">
														Remove it from the labels first, then delete it.
													</p>
													<a
														href={`/admin/label-part${item.vProject ? `?vProject=${encodeURIComponent(item.vProject)}` : ''}`}
														class="text-primary underline underline-offset-2"
													>
														Open labels
													</a>
												{:else}
													<p class="font-semibold text-chart-warning">
														Also deletes {impact.scrapRecordCount} scrap
														{impact.scrapRecordCount === 1 ? 'record' : 'records'}.
													</p>
													<p
														class={impact.unexportedCount > 0
															? 'text-destructive'
															: 'text-muted-foreground'}
													>
														{impact.unexportedCount} of them not exported to QAD.
													</p>
												{/if}
											{/snippet}
											<EditDeleteBtns
												id={item.id}
												actionRoute={'?/deleteGroup'}
												blocked={inLabels}
												warning={inLabels || impact.scrapRecordCount > 0
													? deleteWarning
													: undefined}
											/>
										{/snippet}
									</ItemOwnershipActions>
								</div></Table.Cell
							>
						</Table.Row>
					{:else}
						<Table.Row>
							<Table.Cell colspan={10} class="py-6 text-center text-muted-foreground">
								No part groups found
							</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		</article>
	</div>
</main>
