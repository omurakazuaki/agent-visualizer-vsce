import { AgentState } from './entities';
import { AgentEvent } from './events';

export interface GameState {
  agentState: AgentState;
  currentMission: string | null;
  activeFiles: string[];
  eventQueue: AgentEvent[];
}

export function createInitialGameState(): GameState {
  return {
    agentState: 'idle',
    currentMission: null,
    activeFiles: [],
    eventQueue: [],
  };
}
