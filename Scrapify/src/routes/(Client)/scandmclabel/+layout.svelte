<script lang="ts">
	import type { LayoutProps } from './$types';
	import { provideI18n } from '$lib/i18n/i18n.svelte';

	let { data, children }: LayoutProps = $props();

	const i18n = provideI18n(() => data.locale);

	// Keep <html lang> in sync after a client-side switch; SSR sets it in hooks.server.ts.
	// Other pages are not translated, so restore app.html's `en` when leaving Assembly scan.
	$effect(() => {
		document.documentElement.lang = i18n.locale;
		return () => {
			document.documentElement.lang = 'en';
		};
	});
</script>

{@render children()}
