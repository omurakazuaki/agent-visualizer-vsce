import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MainScene } from './scenes/MainScene';
import { AgentEvent } from '../domain/events';

declare function acquireVsCodeApi(): { postMessage(message: unknown): void };

const vscode = acquireVsCodeApi();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 320,
  height: 240,
  pixelArt: true,
  backgroundColor: '#0a0a1a',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, MainScene],
});

// Listen for events from the VS Code extension
window.addEventListener('message', (e: MessageEvent) => {
  const event = e.data as AgentEvent;
  if (!event || !event.type) return;

  const mainScene = game.scene.getScene('MainScene') as MainScene;
  if (mainScene && mainScene.scene.isActive()) {
    mainScene.handleAgentEvent(event);
  }
});

// Notify extension that webview is ready
vscode.postMessage({ type: 'ready' });
