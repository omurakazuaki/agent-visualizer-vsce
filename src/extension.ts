import * as vscode from 'vscode';
import { WebSocketServer } from './infrastructure/websocketServer';
import { WebviewManager } from './infrastructure/webviewManager';
import { HookConfigurator } from './infrastructure/hookConfigurator';
import { ClaudeHookAdapter } from './adapters/claudeHookAdapter';
import { EventProcessor } from './application/eventProcessor';

let wsServer: WebSocketServer | null = null;

export function activate(context: vscode.ExtensionContext): void {
  const adapter = new ClaudeHookAdapter();
  const webviewManager = new WebviewManager(context);

  // Command: Open the visualizer panel
  context.subscriptions.push(
    vscode.commands.registerCommand('agentVisualizer.open', async () => {
      webviewManager.createOrShow();

      if (!wsServer) {
        const port = vscode.workspace
          .getConfiguration('agentVisualizer')
          .get<number>('websocketPort', 19836);

        wsServer = new WebSocketServer(port);

        const processor = new EventProcessor(adapter, {
          emit: (event) => webviewManager.postEvent(event),
        });

        wsServer.onMessage((rawJson) => {
          processor.process(rawJson);
        });

        try {
          await wsServer.start();
        } catch (err) {
          vscode.window.showErrorMessage(
            `Agent Visualizer: Failed to start WebSocket server: ${err}`,
          );
          wsServer = null;
        }
      }
    }),
  );

  // Command: Setup Claude Code hooks
  context.subscriptions.push(
    vscode.commands.registerCommand('agentVisualizer.setupHooks', () => {
      HookConfigurator.configure(context);
    }),
  );

  // Cleanup on deactivate
  context.subscriptions.push({
    dispose: () => {
      if (wsServer) {
        wsServer.stop();
        wsServer = null;
      }
    },
  });
}

export function deactivate(): void {
  if (wsServer) {
    wsServer.stop();
    wsServer = null;
  }
}
