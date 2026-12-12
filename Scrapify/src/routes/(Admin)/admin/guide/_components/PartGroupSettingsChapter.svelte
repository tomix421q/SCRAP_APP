<script lang="ts">
	import type { GuideChapterProps } from '$lib/i18n/guide/guideLocale';
	import ComingSoon from './ComingSoon.svelte';

	let { locale }: GuideChapterProps = $props();
</script>

<ComingSoon {locale} />
