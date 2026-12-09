import { algorithmMap, algorithms, taskMap, tasks } from "../content";
import type { Algorithm, TaskId } from "../content";

const blobs = new Map<string, string>();

function blob(algorithm: Algorithm): string {
  const cached = blobs.get(algorithm.id);
  if (cached) return cached;
  const parts: string[] = [
    algorithm.name,
    algorithm.nameEn,
    algorithm.summary,
    algorithm.family,
    ...algorithm.aliases,
    ...algorithm.libraries,
    ...algorithm.tasks.map((id) => `${taskMap[id].name} ${taskMap[id].short}`),
  ];
  for (const block of algorithm.principle) {
    parts.push(block.title, ...block.paragraphs, block.formula?.caption ?? "", ...(block.steps ?? []));
  }
  parts.push(...algorithm.pros, ...algorithm.cons, ...algorithm.pitfalls.flatMap((item) => [item.title, item.detail]));
  parts.push(...algorithm.knobs.flatMap((knob) => [knob.name, knob.hint]));
  const text = parts.join("\n").toLowerCase();
  blobs.set(algorithm.id, text);
  return text;
}

export function filterAlgorithms(query: { q: string; taskIds: string[]; mode: "any" | "all" }): Algorithm[] {
  const q = query.q.trim().toLowerCase();
  const known = new Set(tasks.map((task) => task.id));
  const taskIds = query.taskIds.filter((id): id is TaskId => known.has(id as TaskId));
  return algorithms.filter((algorithm) => {
    const taskOk =
      taskIds.length === 0 ||
      (query.mode === "all"
        ? taskIds.every((id) => algorithm.tasks.includes(id))
        : taskIds.some((id) => algorithm.tasks.includes(id)));
    if (!taskOk) return false;
    if (!q) return true;
    return blob(algorithm).includes(q);
  });
}

export function getAlgorithm(id: string): Algorithm | undefined {
  return algorithmMap[id];
}
