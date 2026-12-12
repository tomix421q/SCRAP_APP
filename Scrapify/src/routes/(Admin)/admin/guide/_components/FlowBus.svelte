<script lang="ts">
	/**
	 * Connector column between two stacks of blocks: lines leave the left blocks at `from`,
	 * meet on one vertical bus and enter the right blocks at `to`.
	 * Positions are the blocks' vertical centres in percent of the column height.
	 */
	let { from, to }: { from: number[]; to: number[] } = $props();

	const all = $derived([...from, ...to]);
	const busTop = $derived(Math.min(...all));
	const busBottom = $derived(Math.max(...all));
</script>

<!-- Wide screens: drawn bus. Narrow screens stack the blocks, so a short vertical dash replaces it. -->
<svg
	class="bus hidden w-14 shrink-0 self-stretch min-[800px]:block"
	viewBox="0 0 100 100"
	preserveAspectRatio="none"
	aria-hidden="true"
>
	{#each from as y (y)}
		<line x1="0" y1={y} x2="50" y2={y} />
	{/each}
	{#if busBottom > busTop}
		<line x1="50" y1={busTop} x2="50" y2={busBottom} />
	{/if}
	{#each to as y (y)}
		<line x1="50" y1={y} x2="100" y2={y} />
	{/each}
</svg>
<div class="dash mx-auto h-6 w-0.5 min-[800px]:hidden" aria-hidden="true"></div>

<style>
	line {
		stroke: hsl(var(--primary));
		stroke-width: 2px;
		stroke-dasharray: 6px 8px;
		vector-effect: non-scaling-stroke;
		opacity: 0.8;
		animation: flow 1.1s linear infinite;
	}
	.dash {
		background-image: repeating-linear-gradient(
			180deg,
			hsl(var(--primary)) 0 6px,
			transparent 6px 14px
		);
		background-size: 2px 28px;
		animation: flowv 1.1s linear infinite;
	}
	@keyframes flow {
		to {
			stroke-dashoffset: -28px;
		}
	}
	@keyframes flowv {
		to {
			background-position: 0 28px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		line,
		.dash {
			animation: none;
		}
	}
</style>
