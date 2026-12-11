export function truncateToWords(text: string | null | undefined, n: number): string {
  if (!text) return '';
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length <= n ? text : words.slice(0, n).join(' ') + '…';
}
