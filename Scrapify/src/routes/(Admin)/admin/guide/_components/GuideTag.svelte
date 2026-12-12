<script lang="ts">
	interface Props {
		/** Short uppercase tag, e.g. "Example" or "Screenshot", so illustrations are never mistaken for real settings. */
		label: string;
		tone?: 'primary' | 'info';
	}

	let { label, tone = 'primary' }: Props = $props();
</script>

<span
	class="shrink-0 self-start rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wider uppercase {tone ===
	'info'
		? 'border-chart-info/60! text-chart-info'
		: 'border-primary! text-primary'}">{label}</span
>
