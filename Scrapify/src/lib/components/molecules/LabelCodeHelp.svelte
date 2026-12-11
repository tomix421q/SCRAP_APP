<script lang="ts">
	import HelpTooltip from '@/components/atoms/HelpTooltip.svelte';
</script>

<!-- Help next to "Label code", shared by the label form and its read-only preview. -->
<HelpTooltip label="Pomoc k labelom a maskám">
	<div class="space-y-3 [&_code]:text-warning">
		<div>
			<p class="font-semibold text-info">Maska DMC</p>
			<p>Naskenovaný DMC sa musí zhodovať s maskou celý. Na veľkosti písmen nezáleží.</p>
			<p class="mt-1">
				<code>*</code> = 1 a viac písmen alebo číslic. Pomlčku ani medzeru nezastúpi. Na počte
				<code>*</code> nezáleží.
			</p>
			<p class="mt-1">Príklad: <code>ABC-*</code> → <code>ABC-12345</code> ✓</p>
		</div>
		<div>
			<p class="font-semibold text-info">Strana dielu (nepovinné)</p>
			<p>
				Pridaj <code>{'{SIDE}'}</code> kamkoľvek do masky. DMC potom musí niekde obsahovať
				<code>FR</code>, <code>FL</code>, <code>RR</code> alebo <code>RL</code>.
			</p>
			<p class="mt-1">
				Príklad: <code>{'{SIDE}'}ABC-*</code> → <code>ABC-FR123</code> ✓,
				<code>ABC-123</code> ✗
			</p>
		</div>
		<div>
			<p class="font-semibold text-info">Quantity scrap</p>
			<p>
				<code>QNT-SCRAP-</code> + linka alebo projekt (napr. <code>QNT-SCRAP-540</code>) nie je
				maska DMC. Operátor ho vyberie tlačidlom Quantity scrap a zadá množstvá pre priradené
				skupiny dielov.
			</p>
		</div>
	</div>
</HelpTooltip>
