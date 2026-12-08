// Types for lesson-filter.mjs (the app imports it from electron/learning/).
export const MARKER: string;
export type Lesson =
  | { kind: 'rule'; scope: string; op: 'add' | 'replace' | 'remove'; target?: string; rule?: string; why: string; check?: string; evidence: string }
  | { kind: 'recipe'; topic: string; applies_to: string; steps: string[]; verify: string[]; pitfalls: string[]; sources: string[]; evidence: string };
export function checkLesson(raw: unknown): { ok: true; lesson: Lesson } | { ok: false; errors: string[] };
export function fingerprint(lesson: Lesson): Promise<string>;
export function issueFor(lesson: Lesson, meta: { install: string; app: string; role: string; provider: string; model: string; rules: number }): Promise<{ title: string; body: string; fingerprint: string }>;
export function lessonFromIssue(body: string): { lesson?: unknown; install?: string; error?: string };
export function scanRulesText(text: string): string[];
