import { color, radius } from '@skillrx/tokens';

/** The card's styles, from SkillRx tokens. System fonts: the card loads nothing from the network. */
export const CARD_CSS = `
:root{--ink:${color.ink};--text:${color.text};--muted:${color.muted};--frame:${color.frame};--surface:${color.surface};--border:${color.border};
--teal:${color.teal};--tealText:${color.tealText};--tealTint:${color.tealTint};--amber:${color.amber};--amberTint:${color.amberTint};
--danger:${color.danger};--dangerTint:${color.dangerTint};--r:${radius.md}px}
[data-theme=dark]{--ink:#F2F4F7;--text:#E4E7EC;--muted:#A3ACBA;--frame:#141A24;--surface:#1B2330;--border:#2A3443;--tealText:#7FD4C6;--tealTint:#12332F;--amberTint:#3A2A12;--dangerTint:#3A1A18}
*{box-sizing:border-box}
body{margin:0;font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif;color:var(--text);background:transparent}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:16px 18px;margin:4px}
.brand{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:12px;margin-bottom:8px}
.mark{width:20px;height:20px;border-radius:6px;background:var(--teal);color:#fff;font-weight:700;font-size:9px;display:flex;align-items:center;justify-content:center}
h1{font-size:18px;line-height:1.3;margin:0;color:var(--ink)}
.sub{color:var(--muted);margin-top:2px}
.badges{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.badge{font-size:12px;padding:2px 8px;border-radius:999px;background:var(--tealTint);color:var(--tealText)}
.tier{margin-top:12px;padding:8px 12px;border-radius:10px;font-weight:600}
.tier.draft{background:var(--frame);color:var(--muted)}
.tier.live{background:var(--amberTint);color:var(--amber)}
.tier.irreversible{background:var(--dangerTint);color:var(--danger)}
dl{display:grid;grid-template-columns:minmax(110px,30%) 1fr;gap:6px 14px;margin:14px 0 0}
dt{color:var(--muted)}dd{margin:0;overflow-wrap:anywhere;color:var(--ink)}
del{color:var(--muted);margin-right:6px}
table{width:100%;border-collapse:collapse;margin-top:14px;font-size:13px}
th{text-align:left;color:var(--muted);font-weight:600;border-bottom:1px solid var(--border);padding:6px 8px 6px 0}
td{border-bottom:1px solid var(--border);padding:6px 8px 6px 0;vertical-align:top;overflow-wrap:anywhere}
.notes{margin:12px 0 0;padding:0;list-style:none}
.notes li{padding:8px 12px;border-radius:10px;background:var(--amberTint);color:var(--amber);margin-top:6px}
.tone-good{border-left:4px solid var(--teal)}.tone-danger{border-left:4px solid var(--danger)}.tone-warn{border-left:4px solid var(--amber)}
.impact{margin-top:12px;color:var(--ink);font-weight:600}
.undo{margin-top:4px;color:var(--muted)}
.actions{display:flex;gap:10px;align-items:center;margin-top:16px;flex-wrap:wrap}
button{font:inherit;font-weight:600;border-radius:12px;padding:10px 18px;border:1px solid var(--border);background:var(--surface);color:var(--ink);cursor:pointer;min-height:44px}
button.primary{background:var(--teal);border-color:var(--teal);color:#fff}
button.primary.irreversible{background:var(--danger);border-color:var(--danger)}
button:disabled{opacity:.5;cursor:default}
input{font:inherit;font-size:18px;letter-spacing:4px;width:110px;padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--surface);color:var(--ink)}
.code{margin-top:14px;color:var(--ink)}.code b{font-size:18px;letter-spacing:3px}
.status{color:var(--muted)}
.after{margin-top:14px}
`;
