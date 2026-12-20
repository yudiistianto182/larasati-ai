export function parseProductDate(value?: string | null) {
  const text = value?.trim() || "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return Date.parse(`${text}T00:00:00+07:00`);
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(text)) {
    return Date.parse(`${text.replace(" ", "T")}+07:00`);
  }
  return Date.parse(text);
}
