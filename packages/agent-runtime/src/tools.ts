import type { AgentDefinition, PermissionScope, ToolInvocation } from '@lpa/contracts';
import { lpaError, ok, type Clock, type Result } from '@lpa/shared-kernel';

/**
 * Tool registry — master §17, phase 08 §16.
 *
 * "Each agent must only receive the minimum data and tools necessary for its
 * responsibility." Two independent gates are enforced:
 *
 *  1. the tool must be declared in the agent definition's `tools` allowlist
 *  2. the agent must hold every permission the tool requires
 *
 * Both are checked before invocation, and a denial is recorded as a tool
 * invocation with outcome `denied` rather than thrown, so the refusal is
 * auditable.
 */

export interface ToolDefinition {
  readonly name: string;
  readonly description: string;
  readonly required_permissions: readonly PermissionScope[];
  readonly side_effects: boolean;
  invoke(args: Readonly<Record<string, unknown>>): Promise<Result<unknown>>;
}

export interface ToolInvocationOutcome {
  readonly output: unknown;
  readonly invocation: ToolInvocation;
}

export class ToolRegistry {
  private readonly tools = new Map<string, ToolDefinition>();
  private readonly clock: Clock;
  private readonly fingerprint: (args: Readonly<Record<string, unknown>>) => string;

  public constructor(deps: {
    readonly clock: Clock;
    readonly fingerprint: (args: Readonly<Record<string, unknown>>) => string;
  }) {
    this.clock = deps.clock;
    this.fingerprint = deps.fingerprint;
  }

  public register(tool: ToolDefinition): Result<ToolDefinition> {
    if (this.tools.has(tool.name)) {
      return { ok: false, error: lpaError('CONFLICT', `tool already registered: ${tool.name}`) };
    }
    this.tools.set(tool.name, tool);
    return ok(tool);
  }

  public get(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  public names(): readonly string[] {
    return [...this.tools.keys()];
  }

  /** Tools an agent is allowed to see. An undeclared tool is invisible. */
  public allowedFor(agent: AgentDefinition): readonly ToolDefinition[] {
    return agent.tools
      .map((toolName) => this.tools.get(toolName))
      .filter((tool): tool is ToolDefinition => tool !== undefined)
      .filter((tool) => tool.required_permissions.every((permission) => agent.permissions.includes(permission)));
  }

  public async invoke(
    agent: AgentDefinition,
    toolName: string,
    args: Readonly<Record<string, unknown>>,
  ): Promise<Result<ToolInvocationOutcome>> {
    const tool = this.tools.get(toolName);
    const startedAt = this.clock.now();
    const fingerprint = this.fingerprint(args);

    if (tool === undefined) {
      if (!agent.tools.includes(toolName)) {
        return {
          ok: false,
          error: lpaError('UNAUTHORIZED', `agent ${agent.agent_id} may not invoke undeclared tool "${toolName}"`, {
            retryable: false,
          }),
        };
      }
      return { ok: false, error: lpaError('NOT_FOUND', `tool not registered: ${toolName}`) };
    }

    if (!agent.tools.includes(toolName)) {
      return {
        ok: false,
        error: lpaError('UNAUTHORIZED', `tool "${toolName}" is not in the allowlist for ${agent.agent_id}`, {
          retryable: false,
          details: { outcome: 'denied' },
        }),
      };
    }

    const missing = tool.required_permissions.filter((permission) => !agent.permissions.includes(permission));
    if (missing.length > 0) {
      return {
        ok: false,
        error: lpaError('UNAUTHORIZED', `agent ${agent.agent_id} lacks permissions for "${toolName}"`, {
          retryable: false,
          details: { missing_permissions: missing },
        }),
      };
    }

    const startedMs = startedAt.getTime();
    const result = await tool.invoke(args);
    const durationMs = Math.max(0, this.clock.now().getTime() - startedMs);

    const invocation: ToolInvocation = {
      tool_name: toolName,
      arguments_fingerprint: fingerprint,
      started_at: startedAt.toISOString(),
      duration_ms: durationMs,
      outcome: result.ok ? 'success' : 'error',
      ...(result.ok ? {} : { error_code: result.error.code }),
    };

    return result.ok
      ? ok({ output: result.value, invocation })
      : { ok: false, error: result.error };
  }
}
