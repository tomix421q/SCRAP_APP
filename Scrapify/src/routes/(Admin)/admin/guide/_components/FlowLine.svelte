<script lang="ts">
	/** `map`: horizontal connector between blocks (vertical on narrow screens); `down`: always vertical. */
	let { variant = 'map' }: { variant?: 'map' | 'down' } = $props();
</script>

<div class="flowline {variant}" aria-hidden="true"></div>

<style>
	.flowline {
		height: 2px;
		background-image: repeating-linear-gradient(
			90deg,
			hsl(var(--primary)) 0 6px,
			transparent 6px 14px
		);
		background-size: 28px 2px;
		animation: flow 1.1s linear infinite;
		opacity: 0.8;
	}
	.map {
		flex: 0 0 36px;
		min-width: 0;
		align-self: center;
	}
	.down {
		width: 2px;
		height: 28px;
		flex: 0 0 auto;
		background-image: repeating-linear-gradient(
			180deg,
			hsl(var(--primary)) 0 6px,
			transparent 6px 14px
		);
		background-size: 2px 28px;
		animation-name: flowv;
	}
	@keyframes flow {
		to {
			background-position: 28px 0;
		}
	}
	@keyframes flowv {
		to {
			background-position: 0 28px;
		}
	}
	@media (max-width: 900px) {
		.map {
			width: 2px;
			height: 22px;
			flex: 0 0 22px;
			background-image: repeating-linear-gradient(
				180deg,
				hsl(var(--primary)) 0 6px,
				transparent 6px 14px
			);
			background-size: 2px 28px;
			animation-name: flowv;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.flowline {
			animation: none;
		}
	}
</style>
