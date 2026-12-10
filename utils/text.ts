/** Escapes RegExp special characters so `text` can be matched literally. */
export const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** RegExp that matches `text` exactly (whole string, no partial matches). */
export const exactText = (text: string): RegExp => new RegExp(`^${escapeRegExp(text)}$`);
