type Truthy = string | number | false | null | undefined;

export function cn(...values: Truthy[]): string {
  return values
    .filter((value): value is string | number => Boolean(value))
    .join(" ");
}
