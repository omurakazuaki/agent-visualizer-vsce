import { AgentEvent } from '../domain/events';

/**
 * Port for receiving raw events from an external source (e.g., WebSocket).
 */
export interface EventReceiver {
  onRawEvent(callback: (rawJson: string) => void): void;
  start(): Promise<void>;
  stop(): Promise<void>;
}

/**
 * Port for emitting processed events to the visualizer frontend.
 */
export interface EventEmitter {
  emit(event: AgentEvent): void;
}

/**
 * Port for converting raw agent-specific JSON into AgentEvent.
 */
export interface EventAdapter {
  convert(rawJson: string): AgentEvent | null;
}
