/**
 * Game entity models for the visualizer scene.
 */

export type AgentState = 'idle' | 'walk' | 'action' | 'stun';

export interface Position {
  x: number;
  y: number;
}

export interface GameEntity {
  id: string;
  position: Position;
}

export interface AgentEntity extends GameEntity {
  state: AgentState;
}

export interface SourceCodeEntity extends GameEntity {
  fileName: string;
}

export interface ToolEntity extends GameEntity {
  toolType: 'terminal' | 'read' | 'write' | 'search' | 'web';
}

export interface McpEntity extends GameEntity {
  isTransmitting: boolean;
}
