/** Replaces `{name}` placeholders with params. Unknown placeholders are left untouched. */
function interpolate(template: string, params?: Record<string, string | number>): string {
	if (!params) return template;
	return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
		Object.hasOwn(params, name) ? String(params[name]) : placeholder
	);
}

/**
 * Looks up `key` in a flat dictionary and fills `{param}` placeholders.
 * A missing key returns the key itself, so a gap in a dictionary never throws.
 */
export function t<K extends string>(
	dictionary: Partial<Record<K, string>>,
	key: K,
	params?: Record<string, string | number>
): string {
	const template = dictionary[key];
	return typeof template === 'string' ? interpolate(template, params) : key;
}

/** Returns `value` when it is one of `allowed`, otherwise `fallback`. */
export function parseLocale<L extends string>(
	value: unknown,
	allowed: readonly L[],
	fallback: L
): L {
	return allowed.find((locale) => locale === value) ?? fallback;
}
