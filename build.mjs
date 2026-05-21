// 扫描 reports/ 里的每日报告,生成 manifest.json 供网页读取。
// 用法:node build.mjs   (每天生成新报告后跑一次)
import { readdirSync, readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = dirname(fileURLToPath(import.meta.url));
const reportsDir = join(root, "reports");

function extractHeadline(content) {
  const lines = content.split("\n");
  let afterHead = false, firstBold = "";
  for (const line of lines) {
    const m = line.match(/\*\*(.+?)\*\*/);
    if (m && !firstBold) firstBold = m[1];
    if (/头条/.test(line)) { afterHead = true; continue; }
    if (afterHead && m) return m[1];
  }
  return firstBold || "查看当日报告";
}

const reports = readdirSync(reportsDir)
  .filter(f => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
  .map(file => {
    const date = file.replace(".md", "");
    const content = readFileSync(join(reportsDir, file), "utf8");
    return { date, file: "reports/" + file, headline: extractHeadline(content) };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

writeFileSync(
  join(reportsDir, "manifest.json"),
  JSON.stringify({ generated: new Date().toISOString(), reports }, null, 2)
);

console.log(`manifest.json 已更新 — 共 ${reports.length} 份报告`);
