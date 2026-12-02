// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			/** Language from the `locale` cookie; `sk` when missing or invalid. */
			locale: import('$lib/i18n/locales').Locale;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
	// Injected by Vite `define` from package.json (see vite.config.ts).
	const __APP_VERSION__: string;
	// ISO timestamp of the build, injected by Vite `define` (see vite.config.ts).
	const __APP_BUILD_TIME__: string;
	// Recent app commits read from git at build time (see vite.config.ts).
	const __APP_CHANGELOG__: ChangelogEntry[];

	interface ChangelogEntry {
		hash: string;
		/** ISO 8601 author date. */
		date: string;
		subject: string;
	}
}

export {};
