import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

interface HookEntry {
  hooks: Array<{ type: string; command: string }>;
}

interface ClaudeSettings {
  hooks?: Record<string, HookEntry[]>;
  [key: string]: unknown;
}

const HOOK_EVENTS = [
  'UserPromptSubmit',
  'PreToolUse',
  'PostToolUse',
  'PostToolUseFailure',
  'Stop',
] as const;

/**
 * Configures Claude Code hooks in .claude/settings.json
 * to relay events to the Agent Visualizer extension.
 */
export class HookConfigurator {
  static async configure(context: vscode.ExtensionContext): Promise<void> {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
      vscode.window.showErrorMessage('No workspace folder open. Please open a folder first.');
      return;
    }

    const workspaceRoot = workspaceFolders[0].uri.fsPath;
    const relayScriptPath = path.join(context.extensionPath, 'scripts', 'relay.js');

    const claudeDir = path.join(workspaceRoot, '.claude');
    const settingsPath = path.join(claudeDir, 'settings.json');

    // Ensure .claude directory exists
    if (!fs.existsSync(claudeDir)) {
      fs.mkdirSync(claudeDir, { recursive: true });
    }

    // Read existing settings or create new
    let settings: ClaudeSettings = {};
    if (fs.existsSync(settingsPath)) {
      try {
        const content = fs.readFileSync(settingsPath, 'utf-8');
        settings = JSON.parse(content);
      } catch {
        // If parse fails, start fresh but warn user
        const choice = await vscode.window.showWarningMessage(
          'Could not parse existing .claude/settings.json. Overwrite?',
          'Yes',
          'No',
        );
        if (choice !== 'Yes') return;
      }
    }

    // Build hook command
    const command = `node "${relayScriptPath}"`;

    // Add hooks
    if (!settings.hooks) {
      settings.hooks = {};
    }

    for (const eventName of HOOK_EVENTS) {
      const hookEntry: HookEntry = {
        hooks: [{ type: 'command', command }],
      };

      if (!settings.hooks[eventName]) {
        settings.hooks[eventName] = [];
      }

      // Check if our hook already exists
      const existing = settings.hooks[eventName].some((entry) =>
        entry.hooks.some((h) => h.command.includes('relay.js')),
      );

      if (!existing) {
        settings.hooks[eventName].push(hookEntry);
      }
    }

    // Write settings
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2), 'utf-8');

    vscode.window.showInformationMessage(
      'Agent Visualizer hooks configured in .claude/settings.json',
    );
  }

  static async remove(context: vscode.ExtensionContext): Promise<void> {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders) return;

    const settingsPath = path.join(workspaceFolders[0].uri.fsPath, '.claude', 'settings.json');
    if (!fs.existsSync(settingsPath)) return;

    try {
      const content = fs.readFileSync(settingsPath, 'utf-8');
      const settings: ClaudeSettings = JSON.parse(content);

      if (!settings.hooks) return;

      for (const eventName of HOOK_EVENTS) {
        const entries = settings.hooks[eventName];
        if (!entries) continue;

        settings.hooks[eventName] = entries.filter(
          (entry) => !entry.hooks.some((h) => h.command.includes('relay.js')),
        );

        if (settings.hooks[eventName].length === 0) {
          delete settings.hooks[eventName];
        }
      }

      if (Object.keys(settings.hooks).length === 0) {
        delete settings.hooks;
      }

      fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2), 'utf-8');
    } catch {
      // Silently ignore cleanup errors
    }
  }
}
