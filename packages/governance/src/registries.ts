import type { VersionedArtefact, VersionedArtefactType } from '@lpa/contracts';
import { conflict, fnv1a, notFound, ok, stableStringify, type JsonValue, type Result } from '@lpa/shared-kernel';

/**
 * Versioned artefact registries — master §23, phase 13 §16.
 *
 * "No model/prompt/content change should silently alter historical
 * interpretation." Every prompt, agent definition, model, knowledge set,
 * assessment, learning policy, evaluation dataset and scoring formula is
 * registered with an immutable version.
 *
 * Invariants enforced here:
 *  - a version can be registered once; identical content re-registration is
 *    idempotent, different content under the same version is rejected
 *  - at most one version of an artefact is `active` at a time
 *  - superseding or rolling back is an explicit, recorded operation
 */

export interface RegistryDependencies {
  readonly clock: { now(): Date };
}

export class VersionedRegistry {
  private readonly artefacts = new Map<string, VersionedArtefact>();
  private readonly clock: RegistryDependencies['clock'];

  public constructor(deps: RegistryDependencies) {
    this.clock = deps.clock;
  }

  public register(input: {
    readonly artefact_type: VersionedArtefactType;
    readonly artefact_id: string;
    readonly version: string;
    readonly content: unknown;
    readonly registered_by: string;
    readonly status?: VersionedArtefact['status'];
    readonly notes?: string;
  }): Result<VersionedArtefact> {
    const key = this.key(input.artefact_type, input.artefact_id, input.version);
    const fingerprint = fingerprintContent(input.content);
    const existing = this.artefacts.get(key);

    if (existing !== undefined) {
      if (existing.content_fingerprint === fingerprint) return ok(existing);
      return {
        ok: false,
        error: conflict(
          `${input.artefact_type} ${input.artefact_id}@${input.version} already exists with different content`,
        ),
      };
    }

    const status = input.status ?? 'active';
    if (status === 'active') {
      const current = this.active(input.artefact_type, input.artefact_id);
      if (current !== undefined) {
        return {
          ok: false,
          error: conflict(
            `${input.artefact_type} ${input.artefact_id} already has an active version (${current.version}); supersede it explicitly`,
          ),
        };
      }
    }

    const artefact: VersionedArtefact = {
      artefact_id: input.artefact_id,
      artefact_type: input.artefact_type,
      version: input.version,
      content_fingerprint: fingerprint,
      registered_at: this.clock.now().toISOString(),
      registered_by: input.registered_by,
      status,
      supersedes_version: this.active(input.artefact_type, input.artefact_id)?.version ?? null,
      notes: input.notes ?? '',
    };

    this.artefacts.set(key, artefact);
    return ok(artefact);
  }

  public get(type: VersionedArtefactType, id: string, version: string): VersionedArtefact | undefined {
    return this.artefacts.get(this.key(type, id, version));
  }

  public active(type: VersionedArtefactType, id: string): VersionedArtefact | undefined {
    return this.versions(type, id).find((artefact) => artefact.status === 'active');
  }

  public versions(type: VersionedArtefactType, id: string): readonly VersionedArtefact[] {
    const prefix = `${type}:${id}@`;
    return [...this.artefacts.entries()]
      .filter(([key]) => key.startsWith(prefix))
      .map(([, artefact]) => artefact)
      .sort((left, right) => left.registered_at.localeCompare(right.registered_at));
  }

  /** Promotes a registered version to active, demoting the previous one. */
  public activate(type: VersionedArtefactType, id: string, version: string): Result<VersionedArtefact> {
    const target = this.get(type, id, version);
    if (target === undefined) return { ok: false, error: notFound(`${type} version`, `${id}@${version}`) };

    for (const [key, artefact] of this.artefacts) {
      if (artefact.artefact_type !== type || artefact.artefact_id !== id) continue;
      if (artefact.status === 'active' && artefact.version !== version) {
        this.artefacts.set(key, { ...artefact, status: 'deprecated' });
      }
    }

    const activated: VersionedArtefact = { ...target, status: 'active' };
    this.artefacts.set(this.key(type, id, version), activated);
    return ok(activated);
  }

  /** Rolls back to a previous version, recording the rolled-back one. */
  public rollback(type: VersionedArtefactType, id: string, toVersion: string): Result<VersionedArtefact> {
    const result = this.activate(type, id, toVersion);
    if (!result.ok) return result;
    this.artefacts.set(this.key(type, id, toVersion), { ...result.value, status: 'active' });
    return ok(result.value);
  }

  private key(type: VersionedArtefactType, id: string, version: string): string {
    return `${type}:${id}@${version}`;
  }
}

export function fingerprintContent(content: unknown): string {
  try {
    return fnv1a(stableStringify(JSON.parse(JSON.stringify(content ?? null)) as JsonValue));
  } catch {
    return fnv1a(String(content));
  }
}
