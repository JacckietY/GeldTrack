import { describe, expect, it, vi } from 'vitest';
import { InProcessEventBus } from './bus.js';

interface TestEvents {
  SomethingHappened: { id: string };
}

describe('InProcessEventBus', () => {
  it('delivers a published event to its subscriber', async () => {
    const bus = new InProcessEventBus<TestEvents>();
    const handler = vi.fn();
    bus.subscribe('SomethingHappened', handler);

    await bus.publish('SomethingHappened', { id: '42' });

    expect(handler).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'SomethingHappened', payload: { id: '42' } }),
    );
  });

  it('keeps delivering when one handler fails and reports the failure', async () => {
    const onError = vi.fn();
    const bus = new InProcessEventBus<TestEvents>(onError);
    const healthy = vi.fn();
    bus.subscribe('SomethingHappened', () => {
      throw new Error('boom');
    });
    bus.subscribe('SomethingHappened', healthy);

    await bus.publish('SomethingHappened', { id: '1' });

    expect(healthy).toHaveBeenCalledOnce();
    expect(onError).toHaveBeenCalledWith(expect.any(Error), 'SomethingHappened');
  });
});
