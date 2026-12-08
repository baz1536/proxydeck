import { fromUnixTime, type IntlFormatFormatOptions, intlFormat, parseISO } from "date-fns";

const isUnixTimestamp = (value: unknown): boolean => {
	if (typeof value !== "number" && typeof value !== "string") return false;
	const num = Number(value);
	if (!Number.isFinite(num)) return false;
	// Check plausible Unix timestamp range: from 1970 to ~year 3000
	// Support both seconds and milliseconds
	if (num > 0 && num < 10000000000) return true; // seconds (<= 10 digits)
	if (num >= 10000000000 && num < 32503680000000) return true; // milliseconds (<= 13 digits)
	return false;
};

const parseDate = (value: string | number): Date | null => {
	if (typeof value !== "number" && typeof value !== "string") return null;
	try {
		return isUnixTimestamp(value) ? fromUnixTime(+value) : parseISO(`${value}`);
	} catch {
		return null;
	}
};

const DATE_LOCALE_BY_LANG: Record<string, string> = {
	et: "et-EE",
};

const HOUR_CYCLE_BY_LANG: Record<string, "h12" | "h23"> = {
	et: "h23",
	vi: "h23",
};

// The UI languages carry no region ("en", not "en-GB"), so on their own they
// would format every English user's dates the US way. When the browser asks
// for a regional variant of the same language, use that instead, so a UK
// browser gets "12 Nov 2026, 08:18:05" rather than "Nov 12, 2026, 8:18:05 AM".
const browserRegionalLocale = (lang: string): string | undefined => {
	if (typeof navigator === "undefined") return undefined;
	const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
	return preferred.find((l) => typeof l === "string" && l.includes("-") && l.slice(0, 2).toLowerCase() === lang);
};

const formatDateTime = (value: string | number, locale = "en-US"): string => {
	const d = parseDate(value);
	if (!d) return `${value}`;
	const lang = (locale || "en").slice(0, 2);
	const resolvedLocale = browserRegionalLocale(lang) || DATE_LOCALE_BY_LANG[lang] || locale;
	// Only force the clock where the locale's own default is wrong; otherwise
	// let it decide (24-hour for en-GB, 12-hour for en-US).
	const hourCycle = HOUR_CYCLE_BY_LANG[lang];
	try {
		return intlFormat(
			d,
			{
				dateStyle: "medium",
				timeStyle: "medium",
				...(hourCycle ? { hourCycle } : {}),
			} as IntlFormatFormatOptions,
			{ locale: resolvedLocale },
		);
	} catch {
		return `${value}`;
	}
};

export { formatDateTime, parseDate, isUnixTimestamp };
