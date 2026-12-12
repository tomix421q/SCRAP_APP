<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import { guideCommon } from '$lib/i18n/guide/common';
	import type { GuideChapterProps } from '$lib/i18n/guide/guideLocale';

	let { locale }: GuideChapterProps = $props();
</script>

<p class="text-muted-foreground">{t(guideCommon[locale], 'soon')}</p>
