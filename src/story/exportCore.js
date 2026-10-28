// The export runner: every way a reader takes something out of the story or an article, in ONE table so behaviour
// changes in one place. Split out of exports.js so light pages (the articles) don't load the atlas planner.
// Behaviour follows the "Button → behaviour" table in docs/story-exports.md (research read 2026-10-23).
//
// Rules: run only from a click; send nothing to any service except Instacart (server-side, food names and grams
// only); never auto-send a prompt. Personal numbers never go into a URL.
import { copyText, download } from "../lib/clip";

// Whole encoded URL. Claude documents ~14,000 characters for ?q=; ChatGPT and Claude both prefilled an ~8 KB URL when
// tested on the preview (2026-10-23). Past this the prompt is copied and the site opens with a "paste it" line.
const MAX_URL = 8000;
/** Off until someone tests the undocumented Amazon Fresh "ingredients landing" POST by hand on the preview (US only). */
export const AMAZON_AFX = false;

/**
 * kind:
 *   "prefill"   copy the full text; open url(text) when it fits in MAX_URL, else url(short line)
 *   "copy-open" copy the text, then open `open`
 *   "share"     navigator.share({ title, text }) when available, else copy (one item per line)
 *   "rich"      clipboard.write text/html + text/plain (Markdown); fallback writeText(Markdown)
 *   "alexa"     copy "Add a, b, c to my shopping list", open alexa.com
 *   "amazon"    copy list, open amazon.com (per-item search links are rendered by the shop checkpoint)
 *   "api"       call our own endpoint, fall back to copy + open
 *   "copy" / "txt" / "md" / "csv" / "ics" / "gcal" / "print"
 * caution: shown as a small β; the target has no documented import, so the reader finishes the job.
 */
export const EXPORT_TARGETS = {
  chatgpt:   { label: "Open in ChatGPT", kind: "prefill", url: (q) => `https://chatgpt.com/?q=${encodeURIComponent(q)}`, app: "ChatGPT" },
  claude:    { label: "Open in Claude", kind: "prefill", url: (q) => `https://claude.ai/new?q=${encodeURIComponent(q)}`, app: "Claude" },
  gemini:    { label: "Open in Gemini", kind: "copy-open", open: "https://gemini.google.com/app", app: "Gemini", prompt: true },
  copy:      { label: "Copy", kind: "copy" },
  notion:    { label: "Copy for Notion", kind: "rich", app: "Notion" },
  md:        { label: "Download .md", kind: "md", hint: "notion" },
  csv:       { label: "Download .csv", kind: "csv", hint: "notion" },
  txt:       { label: "Download .txt", kind: "txt" },
  share:     { label: "Share…", kind: "share", needsShare: true },
  notes:     { label: "Notes", kind: "share", app: "your notes app" },
  reminders: { label: "Reminders", kind: "share", app: "Reminders" },
  keep:      { label: "Google Keep", kind: "share", app: "Google Keep" },
  anylist:   { label: "AnyList", kind: "copy", lines: true, app: "AnyList" },
  alexa:     { label: "Alexa", kind: "alexa", open: "https://alexa.com/", app: "Alexa", caution: true },
  amazon:    { label: "Amazon", kind: "amazon", open: "https://www.amazon.com/", app: "Amazon", caution: true,
               search: (name) => `https://www.amazon.com/s?k=${encodeURIComponent(name)}` },
  instacart: { label: "Instacart", kind: "api", endpoint: "/api/instacart", open: "https://www.instacart.com/", app: "Instacart" },
  ics:       { label: "Prep days (.ics)", kind: "ics" },
  gcal:      { label: "Google Calendar", kind: "gcal" },
  print:     { label: "Print", kind: "print" },
};

export const SHOP_TARGETS = ["share", "notes", "reminders", "keep", "anylist", "alexa", "amazon", "instacart", "copy", "txt"];
export const COACH_TARGETS = ["chatgpt", "claude", "gemini", "copy"];
export const MEAL_TARGETS = ["notion", "md", "csv", "ics", "gcal", "print"];

export const canShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

function openTab(url) {
  const w = window.open(url, "_blank", "noopener,noreferrer");
  return !!w;
}

/** Rich clipboard: HTML (pastes as real blocks in Notion and docs) plus Markdown as text/plain. */
export async function copyRich(html, text) {
  try {
    if (html && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([text], { type: "text/plain" }),
      })]);
      return true;
    }
  } catch { /* fall through to plain text */ }
  return copyText(text);
}

/** Undocumented Amazon Fresh form POST; only used when AMAZON_AFX is switched on after a manual test. */
export function amazonAfxPost(items) {
  const f = document.createElement("form");
  f.method = "POST";
  f.action = "https://www.amazon.com/afx/ingredients/landing";
  f.target = "_blank";
  const i = document.createElement("input");
  i.type = "hidden";
  i.name = "ingredients";
  i.value = JSON.stringify({ ingredients: items.map((x) => ({ name: x.name, quantityList: [{ unit: "GRAMS", amount: Math.max(1, Math.round(x.grams || 0)) }] })) });
  f.appendChild(i);
  document.body.appendChild(f);
  f.submit();
  f.remove();
}

// The copywriter's UI.export[id] line is used only for a target's success path, and only where it matches what the
// button really does (story-exports.md). Notion, Alexa, Amazon, the assistants and calendar keep the research wording.
const COPY_OK = { txt: ["downloaded"], print: ["printing"], ics: ["downloaded"], share: ["shared"],
  notes: ["copiedShare"], reminders: ["copiedShare"], keep: ["copiedShare"], instacart: ["opened"] };
const msg = (ui, id, key, fallback) => (COPY_OK[id]?.includes(key) && ui?.export?.[id]) || fallback;
const PASTE = "Prompt copied. If it isn't typed in already, paste it (Ctrl/Cmd+V).";
const IMPORT_HINT = "Downloaded. In Notion: Settings → Import.";

/**
 * Run one export. payload: { title, text, bodyText?, markdown?, html?, csv?, ics?, gcalUrl?, printHtml?, items?, slug, shortQ? }
 *   text      the body-free text (safe for URLs)
 *   bodyText  optional richer text for the clipboard only (may include opted-in personal numbers)
 *   items     [{ name, display, grams }] for stores and list apps
 * Returns a short status line for an aria-live region.
 */
export async function runExport(id, payload, ui) {
  const t = EXPORT_TARGETS[id];
  if (!t) return "";
  const slug = payload.slug || "relish";
  const clip = payload.bodyText || payload.text || "";
  const lines = payload.items?.length ? payload.items.map((x) => x.display || x.name).join("\n") : clip;
  const app = t.app || t.label;
  switch (t.kind) {
    case "copy":
      return (await copyText(t.lines ? lines : clip))
        ? msg(ui, id, "copied", t.lines ? `Copied, one item per line. Paste it into ${app}'s Add Item box.` : "Copied.")
        : msg(ui, id, "noClipboard", "Couldn't reach the clipboard.");
    case "txt":
      download(`${slug}.txt`, clip);
      return msg(ui, id, "downloaded", "Downloaded.");
    case "md":
      download(`${slug}.md`, payload.markdown || clip, "text/markdown");
      return msg(ui, id, "downloaded", IMPORT_HINT);
    case "csv":
      download(`${slug}.csv`, payload.csv || "", "text/csv");
      return msg(ui, id, "downloadedCsv", `${IMPORT_HINT} A .csv becomes a database.`);
    case "ics":
      download(payload.icsName || "relish-prep-days.ics", payload.ics || "", "text/calendar");
      return msg(ui, id, "downloaded", payload.icsNote || "Downloaded. Open the file to add the repeating prep days to your calendar.");
    case "gcal":
      if (payload.gcalUrl) openTab(payload.gcalUrl);
      return msg(ui, id, "opened", payload.gcalNote || "Google Calendar is open with the first prep day filled in. Save it there; use the .ics for the repeats.");
    case "print": {
      const w = window.open("", "_blank");
      if (!w) { window.print(); return ""; }
      w.document.open();
      w.document.write(payload.printHtml || "<p>Nothing to print.</p>");
      w.document.close();
      w.focus();
      setTimeout(() => { try { w.print(); } catch { /* closed */ } }, 300);
      return msg(ui, id, "printing", "Print window opened.");
    }
    case "rich": {
      const ok = await copyRich(payload.html, payload.markdown || clip);
      return ok ? msg(ui, id, "copied", `Copied. Paste into a ${app} page.`) : msg(ui, id, "noClipboard", "Couldn't reach the clipboard; use Download .md.");
    }
    case "prefill": {
      await copyText(clip);
      const full = t.url(payload.text || "");
      if (full.length <= MAX_URL) {
        openTab(full);
        return msg(ui, id, "prefilled", `${app} is open with your prompt in the box. Read it, then press Enter. (It's on your clipboard too.)`);
      }
      openTab(t.url(payload.shortQ || "Paste the prompt I copied from Relish here."));
      return msg(ui, id, "pasteIt", PASTE);
    }
    case "copy-open": {
      const ok = await copyText(clip);
      openTab(t.open);
      return ok ? msg(ui, id, "pasteIt", t.prompt ? PASTE : `Copied. Paste it into ${app}.`) : msg(ui, id, "noClipboard", `${app} is open; copy the text first.`);
    }
    case "alexa": {
      const names = (payload.items || []).map((x) => x.name);
      const ok = await copyText(names.length ? `Add ${names.join(", ")} to my shopping list` : clip);
      openTab(t.open);
      return ok ? msg(ui, id, "alexa", "Copied. Paste it into Alexa+ chat, or say it to your Echo. Alexa doesn't let other sites add to your list.") : msg(ui, id, "noClipboard", "Couldn't reach the clipboard.");
    }
    case "amazon": {
      if (AMAZON_AFX && payload.items?.length) { amazonAfxPost(payload.items); return msg(ui, id, "afx", "Amazon is open in a new tab. Check each match before you buy."); }
      const ok = await copyText(lines);
      openTab(t.open);
      return ok ? msg(ui, id, "amazon", "List copied and Amazon is open. Paste items into search, or use the search links next to each item.") : msg(ui, id, "noClipboard", "Amazon is open.");
    }
    case "share": {
      if (canShare()) {
        try {
          await navigator.share({ title: payload.title || "Relish", text: clip });
          return msg(ui, id, "shared", t.app ? `Shared. Pick ${app} in the share sheet.` : "Shared.");
        } catch (e) {
          if (e?.name === "AbortError") return "";
        }
      }
      const ok = await copyText(t.app ? lines : clip);
      return ok ? msg(ui, id, "copiedShare", `Copied. Paste it into ${t.app || "your notes app"}.`) : msg(ui, id, "noClipboard", "Couldn't reach the clipboard; use Download .txt.");
    }
    case "api": {
      // open the tab inside the click so pop-up blockers allow it, then point it at the list
      const w = window.open("about:blank", "_blank");
      try {
        const res = await fetch(t.endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ title: payload.title, items: payload.items || [] }) });
        const d = res.ok ? await res.json() : null;
        if (d?.url && /^https:\/\//.test(d.url)) {
          if (w) { w.opener = null; w.location.href = d.url; } else openTab(d.url);
          return msg(ui, id, "opened", `Your list is open on ${app}. Pick a store and check the matches.`);
        }
      } catch { /* fall back */ }
      const ok = await copyText(clip);
      if (w) { w.opener = null; w.location.href = t.open; } else openTab(t.open);
      return ok ? msg(ui, id, "copiedOpen", `List copied. ${app} is open; paste or search the items.`) : msg(ui, id, "openedFallback", `${app} is open.`);
    }
    default:
      return "";
  }
}
