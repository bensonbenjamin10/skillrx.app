import { CARD_JS } from './card-script';
import { CARD_CSS } from './card-style';

/** The one card resource every tool result renders into (MCP Apps; ChatGPT reads the `openai/*` twin keys). */
export const CARD_URI = 'ui://skillrx-admin/card-v1.html';
export const CARD_MIME = 'text/html;profile=mcp-app';

/** `</script` inside the inlined script would end it early; the script never contains it, and this proves it. */
const inlineSafe = (js: string): string => {
  if (/<\/script/i.test(js)) throw new Error('MCP_CARD_UNSAFE_INLINE');
  return js;
};

let cached: string | null = null;

/** Self-contained: styles and script inline, no network requests, every value arrives as data from the host. */
export function cardHtml(): string {
  cached ??= `<!doctype html>
<html lang="en-IN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SkillRx admin</title><style>${CARD_CSS}</style></head>
<body><main id="app" aria-live="polite"></main><script>${inlineSafe(CARD_JS)}</script></body>
</html>`;
  return cached;
}
