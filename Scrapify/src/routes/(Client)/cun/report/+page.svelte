<script lang="ts">
	import { resolve } from '$app/paths';
	import { Download } from '@lucide/svelte';
	import Button from '@/components/ui/button/button.svelte';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import { CUN_SHIFTS } from '$lib/cun/catalog';
	import type { CunReportShift } from '$lib/cun/report';
	import type { MessageKey } from '$lib/i18n/dictionaries';

	const i18n = useI18n();
	const { t } = i18n;

	const fieldClass =
		'h-9 rounded-lg border border-border bg-background/35 px-3 text-sm text-foreground shadow-inner focus-visible:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30';

	function todayKey(): string {
		const now = new Date();
		const pad = (value: number) => String(value).padStart(2, '0');
		return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
	}

	let date = $state(todayKey());
	let shift = $state<CunReportShift>('morning');

	const shiftOptions: { key: CunReportShift; label: MessageKey }[] = [
		...CUN_SHIFTS.map(({ key }) => ({ key, label: `cun.shift.${key}` as const })),
		{ key: 'all', label: 'cun.report.allDay' }
	];
</script>

<div class="mx-auto flex max-w-xl flex-col gap-6 p-4">
	<div class="flex items-center justify-between gap-4">
		<h1 class="text-xl font-semibold">{t('cun.report.title')}</h1>
		<a href={resolve('/cun')} class="text-sm text-muted-foreground transition hover:text-primary">
			{t('cun.report.back')}
		</a>
	</div>

	<!-- Plain GET form: the browser downloads the file from the export endpoint. -->
	<form
		method="GET"
		data-sveltekit-reload
		action={resolve('/cun/report/export')}
		class="cardNormalize flex flex-col gap-5 p-5"
	>
		<label class="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
			{t('cun.report.date')}
			<input
				class="{fieldClass} inputNormalize max-w-[200px]"
				type="date"
				name="date"
				required
				bind:value={date}
			/>
		</label>
		<input type="hidden" name="shift" value={shift} />

		<div class="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
			{t('cun.report.shift')}
			<div class="flex flex-wrap gap-2">
				{#each shiftOptions as option (option.key)}
					<Button
						type="button"
						size="sm"
						variant={shift === option.key ? 'default' : 'outline'}
						aria-pressed={shift === option.key}
						onclick={() => (shift = option.key)}
					>
						{t(option.label)}
					</Button>
				{/each}
			</div>
		</div>

		<Button type="submit" class="w-fit"><Download />{t('cun.report.export')}</Button>
	</form>
</div>
