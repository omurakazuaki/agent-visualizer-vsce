/**
 * Agent-agnostic event types for the visualizer.
 * These types have no dependency on any specific AI agent (Claude, Copilot, etc.).
 */

export type AgentEventType =
  | 'mission_start'
  | 'tool_use_start'
  | 'tool_use_success'
  | 'tool_use_failure'
  | 'mission_complete';

export type ToolCategory =
  | 'file_read'
  | 'file_write'
  | 'terminal'
  | 'mcp'
  | 'search'
  | 'web'
  | 'agent';

export interface AgentEvent {
  type: AgentEventType;
  timestamp: number;
  toolCategory?: ToolCategory;
  toolName?: string;
  targetFile?: string;
  message?: string;
  error?: string;
  sessionId?: string;
}
