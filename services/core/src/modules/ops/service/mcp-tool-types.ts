import type { z } from 'zod';
import type { ChangeTier, McpCapability } from '../domain/mcp-policy';
import type { ChangeStep } from '../repository/mcp-store';
import type { ApiCaller } from './mcp-api';

/**
 * A connector tool is a job an admin recognises ("publish this topic"), never a route name. A READ tool runs and
 * returns a card; a WRITE tool never changes anything itself: `prepare` reads what it needs and decides exactly which
 * admin calls the change will make, and only `confirm_change` runs them, for the admin who saw the preview.
 */
export interface ToolContext {
  api: ApiCaller;
  doctorId: string;
}

/** What the card draws. A generic shape, so one small widget draws every result. */
export interface CardView {
  kind: 'card' | 'confirm' | 'notice';
  title: string;
  subtitle?: string;
  tone?: 'neutral' | 'good' | 'warn' | 'danger';
  badges?: string[];
  facts?: Array<{ label: string; value: string; before?: string }>;
  table?: { columns: string[]; rows: string[][] };
  notes?: string[];
  [extra: string]: unknown;
}

export interface ReadResult {
  /** One or two sentences for the model; every fact in it is also on the card. */
  summary: string;
  view: CardView;
  /** The rows the model may read, with their ids (hosts keep the card's data out of the model's context). */
  data?: unknown;
}

export interface PreparedChange {
  headline: string;
  facts: Array<{ label: string; value: string; before?: string }>;
  /** Who or what this touches, in a sentence. */
  impact: string;
  warnings: string[];
  /** How to take it back, if it can be. */
  undo: string | null;
  steps: ChangeStep[];
  /** Overrides the tool's tier for this change. */
  tier?: ChangeTier;
  /** The card's line under its title, in place of the tier's usual one (which speaks of learners and notes). */
  tierLabel?: string;
  /** After commit, the read tool and arguments whose card shows the result. */
  after?: { tool: string; args: Record<string, unknown> };
}

interface ToolBase<S extends z.ZodType> {
  name: string;
  title: string;
  /** For the model: when to use it, what it needs, what the admin will see. */
  description: string;
  capability: McpCapability;
  input: S;
}

export interface ReadTool<S extends z.ZodType = z.ZodType> extends ToolBase<S> {
  tier: 'read';
  /**
   * The tool runs one of the admin's OWN doctor actions for real (ADR-0015: an Ask Rx answer from their own day's
   * allowance). Nothing a learner sees changes, so it has no preview; but it is never listed as read-only or
   * repeatable, and like a write it is neither listed nor callable while writes are off.
   */
  spends?: true;
  run(ctx: ToolContext, input: z.infer<S>): Promise<ReadResult>;
}

export interface WriteTool<S extends z.ZodType = z.ZodType> extends ToolBase<S> {
  tier: ChangeTier;
  prepare(ctx: ToolContext, input: z.infer<S>): Promise<PreparedChange>;
}

export type AdminTool = ReadTool | WriteTool;

/** Keep each tool's `input` and handler argument in step without a cast at the call site. */
export const readTool = <S extends z.ZodType>(t: ReadTool<S>): ReadTool => t as unknown as ReadTool;
export const writeTool = <S extends z.ZodType>(t: WriteTool<S>): WriteTool => t as unknown as WriteTool;

/** A refusal a tool raises on purpose, with words for the admin (never a stack trace). */
export class ToolRefusal extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
