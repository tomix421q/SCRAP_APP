<script module lang="ts">
	/** Look of one block in the simplified operator screen drawing. */
	export type TileKind = 'normal' | 'hidden' | 'main' | 'other' | 'noreason';

	export interface Tile {
		label: string;
		kind: TileKind;
		tag?: string;
	}

	const TILE_CLASS: Record<TileKind, string> = {
		normal: 'bg-foreground/10 text-foreground',
		hidden: 'bg-foreground/10 text-foreground opacity-10 scale-90',
		main: 'bg-primary text-primary-foreground',
		other: 'border-dashed border-primary! text-primary',
		noreason: 'bg-foreground/10 text-muted-foreground border-[hsl(var(--chart-warning))]!'
	};
</script>

<script lang="ts">
	interface Props {
		title: string;
		text: string;
		/** Label of the example badge (Example / Príklad). */
		exampleLabel: string;
		/** Caption of the drawn screen in the current phase. */
		chip: string;
		tiles: Tile[];
	}

	let { title, text, exampleLabel, chip, tiles }: Props = $props();
</script>

<div class="cardNormalize flex flex-col gap-3.5 border border-border/40! p-5">
	<div class="flex items-start justify-between gap-3">
		<h3 class="font-semibold">{title}</h3>
		<span
			class="shrink-0 rounded-full border border-primary! px-2 py-0.5 text-[11px] font-semibold tracking-wider text-primary uppercase"
			>{exampleLabel}</span
		>
	</div>
	<p class="min-h-10 text-sm leading-relaxed text-foreground/85">{text}</p>
	<!-- Simplified static drawing, not the real Assembly scan screen -->
	<div
		class="flex flex-col gap-2.5 rounded-xl border border-border/40! bg-background p-3.5"
		aria-hidden="true"
	>
		<span class="self-start rounded-md bg-foreground/10 px-2 py-0.5 text-xs text-muted-foreground"
			>{chip}</span
		>
		<div class="flex min-h-14 flex-wrap items-start gap-2">
			{#each tiles as tile, i (i)}
				<div
					class="flex flex-col gap-0.5 rounded-lg border border-transparent px-2.5 py-2 transition-all duration-500 motion-reduce:transition-none {TILE_CLASS[
						tile.kind
					]}"
				>
					<span class="text-[13px] font-semibold">{tile.label}</span>
					{#if tile.tag}<span class="text-[11px] opacity-90">{tile.tag}</span>{/if}
				</div>
			{/each}
		</div>
	</div>
</div>
