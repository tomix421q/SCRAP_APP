<script lang="ts">
	import { t } from '$lib/utils/i18n';
	import type { guideFlow } from '$lib/i18n/guide/flow';
	import registerOperator from '$lib/assets/guide/register-operator.png';
	import editOperatorPermissions from '$lib/assets/guide/edit-operator-permissions.png';

	let { d }: { d: (typeof guideFlow)['sk'] } = $props();

	const RULES = [
		{ title: 'opRule1Title', text: 'opRule1Text' },
		{ title: 'opRule2Title', text: 'opRule2Text' },
		{ title: 'opRule3Title', text: 'opRule3Text' }
	] as const;
</script>

<div class="cardNormalize flex flex-col gap-5 border border-border/40! p-5">
	<div class="flex flex-col gap-1.5">
		<span
			class="self-start rounded-full border border-primary! px-2.5 py-0.5 text-xs font-semibold tracking-wider text-primary uppercase"
			>{t(d, 'chip')}</span
		>
		<h3 class="text-lg font-semibold">{t(d, 'opTitle')}</h3>
		<p class="text-[15px] leading-relaxed text-foreground/85">{t(d, 'opIntro')}</p>
	</div>
	<div class="flex flex-wrap items-start gap-6">
		<div class="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
			<div class="flex flex-col gap-2">
				<span class="text-[13px] font-semibold text-primary">1 · {t(d, 'opStep1')}</span>
				<img
					src={registerOperator}
					alt={t(d, 'opAlt1')}
					class="block h-auto w-full rounded-xl border border-border/40!"
				/>
			</div>
			<div class="flex flex-col gap-2.5">
				{#each RULES as rule (rule.title)}
					<div
						class="flex flex-col gap-1 rounded-xl border border-border/40! bg-background/60 px-4 py-3.5"
					>
						<span class="text-[15px] font-semibold">{t(d, rule.title)}</span>
						<span class="text-sm leading-relaxed text-foreground/85">{t(d, rule.text)}</span>
					</div>
				{/each}
			</div>
		</div>
		<div class="flex min-w-[260px] flex-[0_1_380px] flex-col gap-2">
			<span class="text-[13px] font-semibold text-primary">2 · {t(d, 'opStep2')}</span>
			<img
				src={editOperatorPermissions}
				alt={t(d, 'opAlt2')}
				class="block h-auto w-full rounded-xl border border-border/40!"
			/>
		</div>
	</div>
</div>
