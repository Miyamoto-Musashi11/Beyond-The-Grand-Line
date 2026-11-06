import { afterEach, describe, expect, it, vi } from 'vitest';
import { requestTravel, resetTravel, subscribeTravel } from '../src/game/travelRequest';

afterEach(() => {
  resetTravel();
  vi.restoreAllMocks();
});

describe('travel requests', () => {
  it('delivers a request made before the scene subscribes', () => {
    requestTravel('dream');

    const handler = vi.fn();
    subscribeTravel(handler);

    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith('dream');
  });

  it('delivers immediately while a scene is subscribed', () => {
    const handler = vi.fn();
    subscribeTravel(handler);

    requestTravel('contact');

    expect(handler).toHaveBeenCalledWith('contact');
  });

  it('stops delivering after the scene unsubscribes', () => {
    const handler = vi.fn();
    const unsubscribe = subscribeTravel(handler);
    unsubscribe();

    requestTravel('skills');

    expect(handler).not.toHaveBeenCalled();
  });

  it('clears listeners and pending work when the world closes', () => {
    requestTravel('treasure');
    const handler = vi.fn();
    subscribeTravel(handler);

    resetTravel();
    requestTravel('origin');

    expect(handler).toHaveBeenCalledTimes(1);

    const nextHandler = vi.fn();
    subscribeTravel(nextHandler);
    expect(nextHandler).toHaveBeenCalledWith('origin');
  });

  it('keeps notifying other scenes when one listener fails', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const healthy = vi.fn();
    subscribeTravel(() => {
      throw new Error('destroyed scene');
    });
    subscribeTravel(healthy);

    expect(() => requestTravel('projects')).not.toThrow();
    expect(healthy).toHaveBeenCalledWith('projects');
    expect(warn).toHaveBeenCalled();
  });
});
