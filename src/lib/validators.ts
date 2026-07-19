export function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function asOptionalString(value: unknown) {
  const text = asString(value);
  return text || undefined;
}

export function titleFromFilename(filename: string) {
  return filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export function knowledgeTypeFromSource(source: string): "pdf" | "docx" | "txt" | "csv" | "url" | "faq" {
  const lower = source.toLowerCase();
  if (/^https?:\/\//.test(lower)) return "url";
  if (lower.endsWith(".pdf")) return "pdf";
  if (lower.endsWith(".docx") || lower.endsWith(".doc")) return "docx";
  if (lower.endsWith(".csv")) return "csv";
  if (lower.endsWith(".txt") || lower.endsWith(".md")) return "txt";
  return "faq";
}
