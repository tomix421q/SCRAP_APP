<script lang="ts">
	import type { LayoutProps } from './$types';
	import { provideI18n } from '$lib/i18n/i18n.svelte';

	let { data, children }: LayoutProps = $props();

	const i18n = provideI18n(() => data.locale);

	// Keep <html lang> in sync after a client-side switch; SSR sets it in hooks.server.ts.
	$effect(() => {
		document.documentElement.lang = i18n.locale;
	});
</script>

{@render children()}
