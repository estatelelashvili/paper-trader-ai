// Copies repo docs into a checked-out GitHub wiki folder and generates Home and _Sidebar.
// Usage: node .github/scripts/sync-wiki.mjs <wiki-dir>
import fs from "node:fs";
import path from "node:path";

const wikiDir = process.argv[2];
if (!wikiDir) throw new Error("Usage: node sync-wiki.mjs <wiki-dir>");

const SOURCES = [
  { dir: ".", only: ["STEP_BY_STEP.md"], group: "Guides" },
  { dir: "docs", group: "Guides" },
  { dir: "prompts/app", group: "App prompts" },
  { dir: "prompts/automation", group: "Automation prompts" },
];

const GROUP_ICONS = { Guides: "📘", "App prompts": "🏗️", "Automation prompts": "⚙️" };
const PAGE_ICONS = [
  [/how to use/i, "🎮"],
  [/step-by-step/i, "🚀"],
  [/cost|faq/i, "💰"],
  [/code quality|security/i, "🛡️"],
  [/pull request|review/i, "🤖"],
  [/e2e|playwright|testing/i, "🧪"],
  [/create|app/i, "📈"],
];
const iconFor = (title) => PAGE_ICONS.find(([re]) => re.test(title))?.[1] ?? "📄";

const pages = [];
for (const src of SOURCES) {
  if (!fs.existsSync(src.dir)) continue;
  const names = src.only ?? fs.readdirSync(src.dir).filter((f) => f.endsWith(".md")).sort();
  for (const name of names) {
    const file = path.join(src.dir, name);
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    const title = text.match(/^#\s+(.+)$/m)?.[1].trim() ?? name.replace(/\.md$/, "");
    const slug = title.replace(/[\/\:?#&"<>|*]+/g, "").trim().replace(/\s+/g, "-");
    const icon = iconFor(title);
    pages.push({ title, slug, icon, group: src.group, text: text.replace(/^#\s+/m, `# ${icon} `) });
  }
}

const notice = (file) =>
  `> This page is generated from \`${file}\` in the repository. Edit it there, not here.\n\n`;

for (const p of pages) {
  fs.writeFileSync(path.join(wikiDir, `${p.slug}.md`), p.text);
}

const groups = [...new Set(pages.map((p) => p.group))];
const link = (p) => `- ${p.icon} [[${p.title}|${p.slug}]]`;
const index = groups
  .map((g) => `### ${GROUP_ICONS[g] ?? "📁"} ${g}\n${pages.filter((p) => p.group === g).map(link).join("\n")}`)
  .join("\n\n");

const readme = fs.existsSync("README.md") ? fs.readFileSync("README.md", "utf8").replace(/\r\n/g, "\n") : "";
fs.writeFileSync(
  path.join(wikiDir, "Home.md"),
  `# 📈 AI Trader Wiki\n\n${notice("README.md and docs")}Paper-trading and multi-asset AI analyzer built with Next.js and Gemini, with GitHub Actions automations.\n\n## 🗺️ Pages\n\n${index}\n\n---\n\n${readme}`,
);
fs.writeFileSync(path.join(wikiDir, "_Sidebar.md"), `**🏠 [[AI Trader Wiki|Home]]**\n\n${index}\n`);
console.log(`Synced ${pages.length} pages.`);
