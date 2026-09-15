/**
 * @lpa/knowledge-retrieval — retrieval as an evidence provider (master §11).
 *
 * This package can retrieve, rank and cite. It cannot write learner state, and
 * no type here exposes a mutation path.
 */

export * from './provider.js';
export * from './in-memory.js';
