import { AgentEvent, AgentEventType, ToolCategory } from '../domain/events';
import { EventAdapter } from '../application/ports';

/**
 * Raw JSON structure from Claude Code hooks (stdin).
 * Only the fields we need are typed here.
 */
interface ClaudeHookPayload {
  session_id?: string;
  hook_event_name?: string;
  tool_name?: string;
  tool_input?: Record<string, unknown>;
  tool_response?: Record<string, unknown>;
  prompt?: string;
  error?: string;
  last_assistant_message?: string;
}

/**
 * Converts Claude Code hook JSON payloads into agent-agnostic AgentEvents.
 * This is the only file that knows about Claude Code's hook format.
 */
export class ClaudeHookAdapter implements EventAdapter {
  convert(rawJson: string): AgentEvent | null {
    let payload: ClaudeHookPayload;
    try {
      payload = JSON.parse(rawJson);
    } catch {
      return null;
    }

    const hookEvent = payload.hook_event_name;
    if (!hookEvent) return null;

    const base = {
      timestamp: Date.now(),
      sessionId: payload.session_id,
    };

    switch (hookEvent) {
      case 'UserPromptSubmit':
        return {
          ...base,
          type: 'mission_start',
          message: payload.prompt ?? '',
        };

      case 'PreToolUse':
        return this.convertPreToolUse(base, payload);

      case 'PostToolUse':
        return {
          ...base,
          type: 'tool_use_success',
          toolName: payload.tool_name,
          toolCategory: this.classifyTool(payload.tool_name),
          targetFile: this.extractFilePath(payload.tool_input),
        };

      case 'PostToolUseFailure':
        return {
          ...base,
          type: 'tool_use_failure',
          toolName: payload.tool_name,
          toolCategory: this.classifyTool(payload.tool_name),
          targetFile: this.extractFilePath(payload.tool_input),
          error: payload.error ?? 'Unknown error',
        };

      case 'Stop':
        return {
          ...base,
          type: 'mission_complete',
        };

      default:
        return null;
    }
  }

  private convertPreToolUse(
    base: { timestamp: number; sessionId?: string },
    payload: ClaudeHookPayload,
  ): AgentEvent {
    const toolName = payload.tool_name ?? '';
    const category = this.classifyTool(toolName);
    const targetFile = this.extractFilePath(payload.tool_input);

    return {
      ...base,
      type: 'tool_use_start',
      toolName,
      toolCategory: category,
      targetFile,
      message: this.extractToolMessage(toolName, payload.tool_input),
    };
  }

  private classifyTool(toolName?: string): ToolCategory {
    if (!toolName) return 'terminal';

    if (/^mcp__/.test(toolName)) return 'mcp';

    switch (toolName) {
      case 'Read':
      case 'Glob':
      case 'Grep':
        return 'file_read';

      case 'Edit':
      case 'Write':
      case 'NotebookEdit':
        return 'file_write';

      case 'Bash':
        return 'terminal';

      case 'WebFetch':
      case 'WebSearch':
        return 'web';

      case 'Agent':
        return 'agent';

      default:
        return 'terminal';
    }
  }

  private extractFilePath(toolInput?: Record<string, unknown>): string | undefined {
    if (!toolInput) return undefined;

    const filePath = toolInput.file_path ?? toolInput.path ?? toolInput.pattern;
    if (typeof filePath === 'string') return filePath;

    return undefined;
  }

  private extractToolMessage(toolName: string, toolInput?: Record<string, unknown>): string {
    if (!toolInput) return toolName;

    switch (toolName) {
      case 'Bash': {
        const cmd = toolInput.command;
        return typeof cmd === 'string' ? cmd.slice(0, 80) : 'Bash';
      }
      case 'Read':
      case 'Edit':
      case 'Write': {
        const fp = toolInput.file_path;
        return typeof fp === 'string' ? `${toolName}: ${fp.split('/').pop()}` : toolName;
      }
      case 'Grep': {
        const pattern = toolInput.pattern;
        return typeof pattern === 'string' ? `Grep: ${pattern.slice(0, 40)}` : 'Grep';
      }
      case 'Glob': {
        const pattern = toolInput.pattern;
        return typeof pattern === 'string' ? `Glob: ${pattern.slice(0, 40)}` : 'Glob';
      }
      default:
        return toolName;
    }
  }
}
