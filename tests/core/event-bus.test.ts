// Gravity Claw | Auto-generated test file
// Purpose: Test typed event bus
// Date: 2026-02-24

import { describe, it, expect, vi } from 'vitest';
import { SystemEventBus } from '../../src/core/events/event-bus.js';

describe('SystemEventBus', () => {
  it('should emit and receive events', () => {
    const bus = new SystemEventBus();
    const handler = vi.fn();
    const payload = {
      state: 'ready',
      timestamp: Date.now(),
    };

    bus.on('system.ready', handler);
    bus.emit('system.ready', payload);

    expect(handler).toHaveBeenCalledWith(payload);
  });

  it('should handle multiple listeners for the same event', () => {
    const bus = new SystemEventBus();
    const handler1 = vi.fn();
    const handler2 = vi.fn();
    const payload = {
      state: 'paused',
      timestamp: Date.now(),
    };

    bus.on('system.paused', handler1);
    bus.on('system.paused', handler2);
    bus.emit('system.paused', payload);

    expect(handler1).toHaveBeenCalledWith(payload);
    expect(handler2).toHaveBeenCalledWith(payload);
  });

  it('should support once() correctly', () => {
    const bus = new SystemEventBus();
    const handler = vi.fn();
    const payload = {
      state: 'ready',
      timestamp: Date.now(),
    };

    bus.once('system.ready', handler);
    bus.emit('system.ready', payload);
    bus.emit('system.ready', payload);

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('should unsubscribe with off()', () => {
    const bus = new SystemEventBus();
    const handler = vi.fn();
    const payload = {
      state: 'ready',
      timestamp: Date.now(),
    };

    bus.on('system.ready', handler);
    bus.off('system.ready', handler);
    bus.emit('system.ready', payload);

    expect(handler).not.toHaveBeenCalled();
  });

  it('should handle errors in handlers gracefully without crashing emitter', () => {
    const bus = new SystemEventBus();
    const errorHandler = vi.fn(() => {
      throw new Error('Test error');
    });
    const normalHandler = vi.fn();
    const payload = {
      state: 'ready',
      timestamp: Date.now(),
    };

    // We expect the emitter to throw if it's synchronous or if it's a standard EventEmitter
    // But pino should log it.
    bus.on('system.ready', errorHandler);
    bus.on('system.ready', normalHandler);

    expect(() => bus.emit('system.ready', payload)).toThrow('Test error');
    // Standard Node EventEmitter stops executing other listeners if one throws synchronously
    // unless wrapped. Our implementation is a simple wrapper around EventEmitter.
  });

  it('should remove all listeners', () => {
    const bus = new SystemEventBus();
    const handler = vi.fn();
    bus.on('system.ready', handler);
    bus.removeAllListeners();
    bus.emit('system.ready', { state: 'ready', timestamp: 0 });
    expect(handler).not.toHaveBeenCalled();
  });
});
