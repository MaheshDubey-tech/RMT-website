import { EventEmitter } from 'node:events';

export type RealtimeEvent =
  | { type: 'inquiry:new'; data: unknown }
  | { type: 'inquiry:updated'; data: unknown }
  | { type: 'visitor:update'; data: unknown }
  | { type: 'ping'; data: { ts: number } };

const globalForBus = globalThis as unknown as {
  __rmtRealtimeBus?: EventEmitter;
};

export const realtimeBus = globalForBus.__rmtRealtimeBus ?? new EventEmitter();
realtimeBus.setMaxListeners(100);
globalForBus.__rmtRealtimeBus = realtimeBus;

export function broadcastRealtime(event: RealtimeEvent): void {
  realtimeBus.emit('event', event);
}
