import { AgentEvent, ToolCategory } from '../../domain/events';
import { AgentSprite } from '../sprites/AgentSprite';
import { SourceCodeSprite } from '../sprites/SourceCodeSprite';
import { ToolSprite } from '../sprites/ToolSprite';
import { McpSprite } from '../sprites/McpSprite';
import { MissionBoard } from '../sprites/MissionBoard';
import { SuccessEffect } from '../effects/SuccessEffect';
import { FailureEffect } from '../effects/FailureEffect';
import { DataTransmitEffect } from '../effects/DataTransmitEffect';

// Layout positions (640x480 logical resolution)
const LAYOUT = {
  agent: { x: 320, y: 260 },
  missionBoard: { x: 320, y: 32 },
  sourceCode: { x: 120, y: 160 },
  toolTerminal: { x: 520, y: 140 },
  toolRead: { x: 520, y: 240 },
  toolWrite: { x: 520, y: 340 },
  mcp: { x: 120, y: 380 },
} as const;

interface TargetInfo {
  x: number;
  y: number;
  highlight: () => void;
}

/**
 * Main game scene: renders the agent world and handles incoming events.
 */
export class MainScene extends Phaser.Scene {
  private agent!: AgentSprite;
  private missionBoard!: MissionBoard;
  private toolTerminal!: ToolSprite;
  private toolRead!: ToolSprite;
  private toolWrite!: ToolSprite;
  private mcp!: McpSprite;
  private successEffect!: SuccessEffect;
  private failureEffect!: FailureEffect;
  private dataTransmitEffect!: DataTransmitEffect;

  private sourceCodeSprites: Map<string, SourceCodeSprite> = new Map();
  private eventQueue: AgentEvent[] = [];
  private processing = false;

  constructor() {
    super({ key: 'MainScene' });
  }

  create(): void {
    // Draw floor
    this.drawFloor();

    // Place game objects
    this.missionBoard = new MissionBoard(this, LAYOUT.missionBoard.x, LAYOUT.missionBoard.y);
    this.toolTerminal = new ToolSprite(this, LAYOUT.toolTerminal.x, LAYOUT.toolTerminal.y, 'terminal');
    this.toolRead = new ToolSprite(this, LAYOUT.toolRead.x, LAYOUT.toolRead.y, 'read');
    this.toolWrite = new ToolSprite(this, LAYOUT.toolWrite.x, LAYOUT.toolWrite.y, 'write');
    this.mcp = new McpSprite(this, LAYOUT.mcp.x, LAYOUT.mcp.y);
    this.agent = new AgentSprite(this, LAYOUT.agent.x, LAYOUT.agent.y);

    // Effects
    this.successEffect = new SuccessEffect(this);
    this.failureEffect = new FailureEffect(this);
    this.dataTransmitEffect = new DataTransmitEffect(this);

    // Status text
    this.add.text(8, 460, 'Agent Visualizer', {
      fontSize: '12px',
      fontFamily: 'monospace',
      color: '#3a4a5a',
    });
  }

  private drawFloor(): void {
    for (let x = 0; x < 640; x += 16) {
      for (let y = 0; y < 480; y += 16) {
        this.add.sprite(x + 8, y + 8, 'floor_tile').setScale(1);
      }
    }
  }

  handleAgentEvent(event: AgentEvent): void {
    this.eventQueue.push(event);
    this.processNextEvent();
  }

  private processNextEvent(): void {
    if (this.processing || this.eventQueue.length === 0) return;

    this.processing = true;
    const event = this.eventQueue.shift()!;

    switch (event.type) {
      case 'mission_start':
        this.handleMissionStart(event);
        break;
      case 'tool_use_start':
        this.handleToolUseStart(event);
        break;
      case 'tool_use_success':
        this.handleToolUseSuccess(event);
        break;
      case 'tool_use_failure':
        this.handleToolUseFailure(event);
        break;
      case 'mission_complete':
        this.handleMissionComplete(event);
        break;
    }
  }

  private finishProcessing(delayMs = 800): void {
    this.time.delayedCall(delayMs, () => {
      this.processing = false;
      this.processNextEvent();
    });
  }

  private handleMissionStart(event: AgentEvent): void {
    this.missionBoard.showMission(event.message);

    // Agent wakes up with a little bounce
    if (this.agent.getState() === 'idle') {
      this.tweens.add({
        targets: this.agent,
        y: this.agent.y - 5,
        duration: 200,
        yoyo: true,
        ease: 'Back.easeOut',
      });
    }

    this.finishProcessing(500);
  }

  private handleToolUseStart(event: AgentEvent): void {
    const target = this.getTargetForTool(event.toolCategory, event.targetFile);

    this.agent.moveTo(target.x, target.y - 10, () => {
      this.agent.doAction();
      target.highlight();

      if (event.toolCategory === 'mcp') {
        this.dataTransmitEffect.play(target.x, target.y - 20);
      }

      this.finishProcessing(600);
    });
  }

  private handleToolUseSuccess(_event: AgentEvent): void {
    this.successEffect.play(this.agent.x, this.agent.y);
    this.agent.celebrate();
    this.finishProcessing(1200);
  }

  private handleToolUseFailure(_event: AgentEvent): void {
    this.failureEffect.play(this.agent.x, this.agent.y);
    this.agent.takeDamage();
    this.mcp.stopTransmit();
    this.finishProcessing(1200);
  }

  private handleMissionComplete(_event: AgentEvent): void {
    this.missionBoard.clear();
    this.agent.returnHome();
    this.mcp.stopTransmit();

    // Clean up source code sprites
    this.sourceCodeSprites.forEach((sprite) => sprite.fadeOut());
    this.sourceCodeSprites.clear();

    this.finishProcessing(800);
  }

  private getTargetForTool(category?: ToolCategory, targetFile?: string): TargetInfo {
    switch (category) {
      case 'file_read':
        return {
          ...this.getOrCreateSourceCode(targetFile),
          highlight: () => {
            this.toolRead.highlight();
            this.getSourceCodeSprite(targetFile)?.highlight();
          },
        };

      case 'file_write':
        return {
          ...this.getOrCreateSourceCode(targetFile),
          highlight: () => {
            this.toolWrite.highlight();
            this.getSourceCodeSprite(targetFile)?.highlight();
          },
        };

      case 'terminal':
        return {
          x: this.toolTerminal.x,
          y: this.toolTerminal.y,
          highlight: () => this.toolTerminal.highlight(),
        };

      case 'mcp':
        return {
          x: this.mcp.x,
          y: this.mcp.y,
          highlight: () => this.mcp.highlight(),
        };

      case 'web':
      case 'search':
        return {
          x: this.toolRead.x,
          y: this.toolRead.y,
          highlight: () => this.toolRead.highlight(),
        };

      case 'agent':
        return {
          x: this.toolTerminal.x,
          y: this.toolTerminal.y,
          highlight: () => this.toolTerminal.highlight(),
        };

      default:
        return {
          x: LAYOUT.agent.x,
          y: LAYOUT.agent.y,
          highlight: () => {},
        };
    }
  }

  private getOrCreateSourceCode(filePath?: string): { x: number; y: number } {
    const key = filePath ?? 'unknown';

    if (!this.sourceCodeSprites.has(key)) {
      // Position source code sprites in a column on the left
      const index = this.sourceCodeSprites.size;
      const y = LAYOUT.sourceCode.y + (index % 4) * 64;
      const x = LAYOUT.sourceCode.x + Math.floor(index / 4) * 80;

      const sprite = new SourceCodeSprite(this, x, y, filePath);
      this.sourceCodeSprites.set(key, sprite);

      // Limit visible files to 8
      if (this.sourceCodeSprites.size > 8) {
        const oldest = this.sourceCodeSprites.entries().next().value;
        if (oldest) {
          oldest[1].fadeOut();
          this.sourceCodeSprites.delete(oldest[0]);
        }
      }
    }

    const sprite = this.sourceCodeSprites.get(key)!;
    return { x: sprite.x, y: sprite.y };
  }

  private getSourceCodeSprite(filePath?: string): SourceCodeSprite | undefined {
    return this.sourceCodeSprites.get(filePath ?? 'unknown');
  }
}
