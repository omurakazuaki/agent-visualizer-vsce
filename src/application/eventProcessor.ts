import { AgentEvent } from '../domain/events';
import { EventAdapter, EventEmitter } from './ports';

/**
 * Processes raw JSON from an agent hook and forwards converted events to the emitter.
 */
export class EventProcessor {
  constructor(
    private adapter: EventAdapter,
    private emitter: EventEmitter,
  ) {}

  process(rawJson: string): void {
    const event = this.adapter.convert(rawJson);
    if (event) {
      this.emitter.emit(event);
    }
  }

  processEvent(event: AgentEvent): void {
    this.emitter.emit(event);
  }
}
