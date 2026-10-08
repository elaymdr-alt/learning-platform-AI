import type { AuthSession, LearnerProfile, UserAccount, UserCredential } from '@lpa/contracts';

import type {
  AccountStore,
  AccountStoreFactory,
  CredentialRepository,
  LearnerProfileRepository,
  SessionRepository,
  UserRepository,
} from './accounts-repositories.js';

class InMemoryUserRepository implements UserRepository {
  private readonly byId = new Map<string, UserAccount>();
  private readonly byEmail = new Map<string, string>();

  public async create(user: UserAccount): Promise<UserAccount> {
    if (this.byEmail.has(user.email)) {
      throw new Error(`email already registered: ${user.email}`);
    }
    this.byId.set(user.user_id, user);
    this.byEmail.set(user.email, user.user_id);
    return user;
  }

  public async getById(userId: string): Promise<UserAccount | undefined> {
    return this.byId.get(userId);
  }

  public async getByEmail(email: string): Promise<UserAccount | undefined> {
    const userId = this.byEmail.get(email);
    return userId === undefined ? undefined : this.byId.get(userId);
  }

  public async updateStatus(userId: string, status: UserAccount['status']): Promise<void> {
    const current = this.byId.get(userId);
    if (current === undefined) throw new Error(`user not found: ${userId}`);
    this.byId.set(userId, { ...current, status, updated_at: new Date().toISOString() });
  }

  public async purgeByUser(userId: string): Promise<void> {
    this.byId.delete(userId);
    this.byEmail.forEach((_userId, email) => {
      if (this.byEmail.get(email) === userId) {
        this.byEmail.delete(email);
      }
    });
  }
}

class InMemoryCredentialRepository implements CredentialRepository {
  private readonly byUserId = new Map<string, UserCredential>();

  public async set(credential: UserCredential): Promise<UserCredential> {
    this.byUserId.set(credential.user_id, credential);
    return credential;
  }

  public async getByUserId(userId: string): Promise<UserCredential | undefined> {
    return this.byUserId.get(userId);
  }

  public async purgeByUser(userId: string): Promise<void> {
    this.byUserId.delete(userId);
  }
}

class InMemorySessionRepository implements SessionRepository {
  private readonly byId = new Map<string, AuthSession>();

  public async create(session: AuthSession): Promise<AuthSession> {
    this.byId.set(session.session_id, session);
    return session;
  }

  public async getById(sessionId: string): Promise<AuthSession | undefined> {
    return this.byId.get(sessionId);
  }

  public async revoke(sessionId: string, revokedAt: string): Promise<void> {
    const current = this.byId.get(sessionId);
    if (current === undefined) throw new Error(`session not found: ${sessionId}`);
    this.byId.set(sessionId, { ...current, revoked_at: revokedAt });
  }

  public async purgeByUser(userId: string): Promise<void> {
    const sessions = [...this.byId.values()].filter((session) => session.user_id === userId);
    for (const session of sessions) {
      this.byId.delete(session.session_id);
    }
  }
}

class InMemoryLearnerProfileRepository implements LearnerProfileRepository {
  private readonly byId = new Map<string, LearnerProfile>();

  public async create(profile: LearnerProfile): Promise<LearnerProfile> {
    this.byId.set(profile.learner_id, profile);
    return profile;
  }

  public async getById(learnerId: string): Promise<LearnerProfile | undefined> {
    return this.byId.get(learnerId);
  }

  public async listByUser(userId: string): Promise<readonly LearnerProfile[]> {
    return [...this.byId.values()].filter((profile) => profile.user_id === userId);
  }

  public async purgeByLearner(learnerId: string): Promise<void> {
    const profiles = [...this.byId.values()].filter((profile) => profile.learner_id === learnerId);
    for (const profile of profiles) {
      this.byId.delete(profile.learner_id);
    }
  }
}

export class InMemoryAccountStore implements AccountStore {
  public readonly users = new InMemoryUserRepository();
  public readonly credentials = new InMemoryCredentialRepository();
  public readonly sessions = new InMemorySessionRepository();
  public readonly learnerProfiles = new InMemoryLearnerProfileRepository();

  public async purgeLearner(learnerId: string): Promise<void> {
    // Mirror of the Postgres adapter (parity, Task 3.2): signup provisions
    // `usr_…` and `lrn_…` separately, so resolve the owning account through
    // `learner_profile` instead of deleting on the learner key. The design
    // decision (account erased only with its last learner profile) is
    // documented on the `AccountStore.purgeLearner` contract.
    const profile = await this.learnerProfiles.getById(learnerId);
    if (profile === undefined) return; // no identity record references this learner
    await this.learnerProfiles.purgeByLearner(learnerId);
    const siblings = await this.learnerProfiles.listByUser(profile.user_id);
    if (siblings.length > 0) return; // the account still owns other learners
    // Last profile of the account: erase the account too — children first.
    await this.sessions.purgeByUser(profile.user_id);
    await this.credentials.purgeByUser(profile.user_id);
    await this.users.purgeByUser(profile.user_id);
  }

  public async transaction<R>(work: (store: AccountStore) => Promise<R>): Promise<R> {
    return work(this);
  }
}

export function inMemoryAccountStoreFactory(): AccountStoreFactory {
  return {
    adapter: 'memory',
    connect: async () => new InMemoryAccountStore(),
    close: async () => undefined,
  };
}
