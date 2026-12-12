export type ClassValue = string | number | false | null | undefined;

/** Joins class names, dropping empty values. */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
