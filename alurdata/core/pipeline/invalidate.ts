import { sameConfig } from "./schemas";
import type { FlowStep, StepResult } from "./types";

export function firstChangedStep(
  previous: readonly FlowStep[],
  next: readonly FlowStep[],
): number {
  const index = previous.findIndex(
    (step, index) =>
      !next[index] ||
      step.id !== next[index].id ||
      !sameConfig(step.config, next[index].config),
  );
  return index === -1 ? Math.min(previous.length, next.length) : index;
}

export function retainUpstreamResults(
  results: Record<string, StepResult>,
  next: readonly FlowStep[],
  fromIndex: number,
): Record<string, StepResult> {
  return Object.fromEntries(
    next
      .slice(0, fromIndex)
      .filter((step) => results[step.id])
      .map((step) => [step.id, results[step.id]]),
  );
}
