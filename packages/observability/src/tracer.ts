import type { SpanKind, TelemetryRecord, TraceContext } from '@lpa/contracts';
import { newId, type Clock, type IdPrefix } from '@lpa/shared-kernel';

/**
 * Tracing — master §16.
 *
 * The required chain is User → Workflow → Agent → Model → Tool → Retrieval →
 * Output → Decision. This implementation is intentionally in-memory and
 * OpenTelemetry-shaped: swapping in an OTLP exporter must not change callers.
 */

export interface SpanOptions {
  readonly kind: SpanKind;
  readonly component: string;
  readonly operation: string;
  readonly learner_id?: string | null;
  readonly workflow_id?: string | null;
  readonly agent_execution_id?: string | null;
  readonly session_id?: string | null;
  readonly attributes?: Readonly<Record<string, unknown>>;
}

export interface SpanOutcome {
  readonly status?: TelemetryRecord['status'];
  readonly error_code?: string;
  readonly decision_outcome?: string;
  readonly model?: { readonly provider: string; readonly model: string; readonly prompt_version: string };
  readonly tokens?: { readonly input: number; readonly output: number };
  readonly estimated_cost_usd?: number | null;
  readonly tool_calls?: readonly string[];
  readonly retrieval_refs?: readonly string[];
  readonly attributes?: Readonly<Record<string, unknown>>;
}

export interface Span {
  readonly context: TraceContext;
  child(options: SpanOptions): Span;
  end(outcome?: SpanOutcome): TelemetryRecord;
  /** Records a non-fatal problem without ending the span. */
  mark(status: TelemetryRecord['status'], errorCode?: string): void;
}

export interface Tracer {
  startSpan(options: SpanOptions): Span;
  records(): readonly TelemetryRecord[];
  findByTrace(traceId: string): readonly TelemetryRecord[];
}

export interface TracerDependencies {
  readonly clock: Clock;
  readonly idGenerator?: (prefix: IdPrefix) => string;
  readonly exporter?: (record: TelemetryRecord) => void;
}

export class InMemoryTracer implements Tracer {
  private readonly collected: TelemetryRecord[] = [];
  private readonly clock: Clock;
  private readonly generate: (prefix: IdPrefix) => string;
  private readonly exporter: ((record: TelemetryRecord) => void) | undefined;

  public constructor(deps: TracerDependencies) {
    this.clock = deps.clock;
    this.generate = deps.idGenerator ?? newId;
    this.exporter = deps.exporter;
  }

  public startSpan(options: SpanOptions): Span {
    return this.createSpan(options, null);
  }

  public records(): readonly TelemetryRecord[] {
    return this.collected;
  }

  public findByTrace(traceId: string): readonly TelemetryRecord[] {
    return this.collected.filter((record) => record.context.trace_id === traceId);
  }

  private createSpan(options: SpanOptions, parent: TraceContext | null): Span {
    const startedAt = this.clock.now();
    const context: TraceContext = {
      trace_id: parent?.trace_id ?? this.generate('trc'),
      span_id: this.generate('trc'),
      parent_span_id: parent?.span_id ?? null,
      workflow_id: options.workflow_id ?? parent?.workflow_id ?? null,
      agent_execution_id: options.agent_execution_id ?? null,
      learner_id: options.learner_id ?? parent?.learner_id ?? null,
      session_id: options.session_id ?? parent?.session_id ?? null,
    };

    let status: TelemetryRecord['status'] = 'ok';
    let errorCode: string | undefined;
    let ended = false;

    const self: Span = {
      context,
      child: (childOptions) => this.createSpan(childOptions, context),
      mark: (nextStatus, code) => {
        status = nextStatus;
        if (code !== undefined) errorCode = code;
      },
      end: (outcome) => {
        if (ended) throw new Error(`span ${context.span_id} already ended`);
        ended = true;
        const finishedAt = this.clock.now();
        const record: TelemetryRecord = {
          context,
          kind: options.kind,
          component: options.component,
          operation: options.operation,
          started_at: startedAt.toISOString(),
          duration_ms: Math.max(0, finishedAt.getTime() - startedAt.getTime()),
          tool_calls: [...(outcome?.tool_calls ?? [])],
          retrieval_refs: [...(outcome?.retrieval_refs ?? [])],
          attributes: { ...(options.attributes ?? {}), ...(outcome?.attributes ?? {}) },
          status: outcome?.status ?? status,
        };

        const resolvedErrorCode = outcome?.error_code ?? errorCode;
        if (resolvedErrorCode !== undefined) record.error_code = resolvedErrorCode;

        if (outcome?.model !== undefined) {
          record.model_provider = outcome.model.provider;
          record.model = outcome.model.model;
          record.prompt_version = outcome.model.prompt_version;
        }
        if (outcome?.tokens !== undefined) {
          record.input_tokens = outcome.tokens.input;
          record.output_tokens = outcome.tokens.output;
        }
        if (outcome?.estimated_cost_usd !== undefined) {
          record.estimated_cost_usd = outcome.estimated_cost_usd;
        }
        if (outcome?.decision_outcome !== undefined) {
          record.decision_outcome = outcome.decision_outcome;
        }

        this.collected.push(record);
        this.exporter?.(record);
        return record;
      },
    };

    return self;
  }
}
