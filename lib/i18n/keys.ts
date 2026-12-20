/** Dot paths of every string leaf in a nested messages object. */
export function messageKeys(messages: unknown, prefix = ""): string[] {
  if (typeof messages === "string") return [prefix];
  if (messages === null || typeof messages !== "object") return [];
  return Object.entries(messages)
    .flatMap(([key, value]) =>
      messageKeys(value, prefix ? `${prefix}.${key}` : key),
    )
    .sort();
}
