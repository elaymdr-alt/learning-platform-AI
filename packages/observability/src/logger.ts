import type { TraceContext } from '@lpa/contracts';

/**
 * Structured logging.
 *
 * Logs carry the trace correlation fields so that operational logs and
 * telemetry join on the same identifiers (master §16).
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogFields {
  readonly context?: TraceContext;
  readonly component?: string;
  readonly [key: string]: unknown;
}

export interface Logger {
  debug(message: string, fields?: LogFields): void;
  info(message: string, fields?: LogFields): void;
  warn(message: string, fields?: LogFields): void;
  error(message: string, fields?: LogFields): void;
  child(fields: LogFields): Logger;
}

export class JsonLogger implements Logger {
  private readonly level: LogLevel;
  private readonly base: LogFields;
  private readonly sink: (line: string) => void;

  public constructor(
    level: LogLevel = 'info',
    base: LogFields = {},
    sink: (line: string) => void = (line) => process.stdout.write(`${line}\n`),
  ) {
    this.level = level;
    this.base = base;
    this.sink = sink;
  }

  public child(fields: LogFields): Logger {
    return new JsonLogger(this.level, { ...this.base, ...fields }, this.sink);
  }

  public debug(message: string, fields?: LogFields): void {
    this.write('debug', message, fields);
  }

  public info(message: string, fields?: LogFields): void {
    this.write('info', message, fields);
  }

  public warn(message: string, fields?: LogFields): void {
    this.write('warn', message, fields);
  }

  public error(message: string, fields?: LogFields): void {
    this.write('error', message, fields);
  }

  private write(level: LogLevel, message: string, fields?: LogFields): void {
    if (LEVEL_ORDER[level] < LEVEL_ORDER[this.level]) return;
    const { context, ...rest } = fields ?? {};
    this.sink(
      JSON.stringify({
        level,
        message,
        ...(context === undefined
          ? {}
          : {
              trace_id: context.trace_id,
              span_id: context.span_id,
              workflow_id: context.workflow_id,
              learner_id: context.learner_id,
            }),
        ...this.base,
        ...rest,
      }),
    );
  }
}

const LEVEL_ORDER: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };
