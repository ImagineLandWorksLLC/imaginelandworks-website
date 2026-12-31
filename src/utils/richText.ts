/**
 * The two kinds of inline markup article text can use: **bold** and [links](/page/). Everything
 * else is escaped. Links must be same-site paths, so data files can't add an outside link unseen.
 */
export function richText(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replace(
      /\[([^\]]+)\]\((\/(?!\/)[^)\s]*)\)/g,
      '<a href="$2" class="text-primary underline underline-offset-4 hover:no-underline">$1</a>'
    )
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}
