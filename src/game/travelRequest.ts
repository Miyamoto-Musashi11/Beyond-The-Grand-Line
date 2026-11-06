import type { SectionId } from '../content/profile';

/**
 * A tiny one-shot channel between the DOM layer and the Phaser scene.
 *
 * A recruiter can open the world straight onto a portfolio island from the
 * static page. If the scene is already running, the handler fires at once;
 * if it is still booting, the request is stored until the scene subscribes.
 */
let pending: SectionId | null = null;
const listeners = new Set<(id: SectionId) => void>();

export function requestTravel(id: SectionId): void {
  if (listeners.size === 0) {
    pending = id;
    return;
  }
  for (const listener of listeners) {
    try {
      listener(id);
    } catch (error) {
      // A destroyed scene must never break the gate's start-up path.
      console.warn('[travelRequest] Listener failed', error);
    }
  }
}

/**
 * Drops every listener and any queued request. Called when the overlay closes
 * so a destroyed scene can never receive the next request.
 */
export function resetTravel(): void {
  listeners.clear();
  pending = null;
}

export function subscribeTravel(handler: (id: SectionId) => void): () => void {
  listeners.add(handler);
  if (pending) {
    const id = pending;
    pending = null;
    handler(id);
  }
  return () => {
    listeners.delete(handler);
  };
}
