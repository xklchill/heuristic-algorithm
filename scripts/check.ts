import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import katex from "katex";
import { algorithms, tasks } from "../src/content";

const problems: string[] = [];

function fail(message: string) {
  problems.push(message);
}

const ids = new Set<string>();
for (const algorithm of algorithms) {
  if (ids.has(algorithm.id)) fail(`重复 id：${algorithm.id}`);
  ids.add(algorithm.id);
  if (algorithm.summary.length < 18) fail(`${algorithm.id} 简介过短`);
  if (algorithm.principle.length < 3) fail(`${algorithm.id} 原理段落不足`);
  if (algorithm.pros.length < 3 || algorithm.cons.length < 2) fail(`${algorithm.id} 优缺点不足`);
  if (algorithm.pitfalls.length < 2 || algorithm.knobs.length < 2) fail(`${algorithm.id} 坑或旋钮不足`);
  if (algorithm.related.length < 2) fail(`${algorithm.id} 相关算法不足`);
  if (algorithm.sources.length < 1) fail(`${algorithm.id} 缺少文献`);
  if (algorithm.tasks.length < 1) fail(`${algorithm.id} 没有任务`);
  if (algorithm.python.length < 1 || algorithm.python.some((sample) => sample.code.split("\n").length < 8)) {
    fail(`${algorithm.id} 的 Python 示例过短`);
  }
  const blob = JSON.stringify(algorithm);
  if (/lorem|TODO|placeholder|占位/i.test(blob)) fail(`${algorithm.id} 含有占位文本`);
  for (const taskId of algorithm.tasks) {
    if (!tasks.some((task) => task.id === taskId)) fail(`${algorithm.id} 引用了未知任务 ${taskId}`);
  }
  for (const related of algorithm.related) {
    if (related === algorithm.id) fail(`${algorithm.id} 关联了自己`);
    if (!algorithms.some((item) => item.id === related)) fail(`${algorithm.id} 关联了未知算法 ${related}`);
  }
  for (const block of algorithm.principle) {
    const text = block.paragraphs.join("");
    if (text.length < 80) fail(`${algorithm.id} / ${block.title} 正文过短`);
    if (block.formula) render(algorithm.id, block.formula.tex, true);
  }
  collectMath(algorithm.id, blob);
}

for (const task of tasks) {
  const count = algorithms.filter((algorithm) => algorithm.tasks.includes(task.id)).length;
  if (count < 2) fail(`任务 ${task.id} 只有 ${count} 个算法`);
  if (task.body.some((paragraph) => paragraph.length < 40)) fail(`任务 ${task.id} 说明过短`);
}

const multi = algorithms.filter((algorithm) => algorithm.tasks.length >= 2).length;
if (multi < 12) fail(`多标签算法只有 ${multi} 个`);

const dir = mkdtempSync(join(tmpdir(), "heuristic-handbook-"));
algorithms.forEach((algorithm, index) => {
  algorithm.python.forEach((sample, sampleIndex) => {
    const file = join(dir, `${index}-${sampleIndex}.py`);
    writeFileSync(file, sample.code, "utf8");
    try {
      execFileSync("python3", ["-m", "py_compile", file], { stdio: "pipe" });
    } catch (error) {
      const stderr = error instanceof Error && "stderr" in error ? String(error.stderr) : String(error);
      fail(`${algorithm.id} Python 语法错误\n${stderr}`);
    }
    try {
      execFileSync("python3", [file], { stdio: "pipe", timeout: 15000 });
    } catch (error) {
      const stderr = error instanceof Error && "stderr" in error ? String(error.stderr) : String(error);
      const stdout = error instanceof Error && "stdout" in error ? String(error.stdout) : "";
      fail(`${algorithm.id} Python 未能跑通\n${stdout}\n${stderr}`);
    }
  });
});

if (problems.length) {
  console.error(problems.join("\n\n"));
  process.exit(1);
}

const counts = tasks.map(
  (task) => `${task.short} ${algorithms.filter((algorithm) => algorithm.tasks.includes(task.id)).length}`,
);
console.log(`算法 ${algorithms.length} 个；任务 ${tasks.length} 个；多标签 ${multi} 个；${counts.join("，")}`);

function render(id: string, tex: string, display: boolean) {
  try {
    katex.renderToString(tex, { throwOnError: true, displayMode: display });
  } catch (error) {
    fail(`${id} 公式无法渲染：${tex}\n${error instanceof Error ? error.message : String(error)}`);
  }
}

function collectMath(id: string, blob: string) {
  const matches = blob.matchAll(/\$([^$]+)\$/g);
  for (const match of matches) {
    // JSON.stringify doubles backslashes; the page renders the unescaped TeX.
    render(id, match[1].replace(/\\\\/g, "\\"), false);
  }
}
