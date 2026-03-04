/**
 * Generates all pixel art textures programmatically using Phaser.js Graphics.
 * No external sprite sheets needed.
 *
 * All sprites are 16x16 pixels, drawn pixel-by-pixel for authentic retro feel.
 */
export class SpriteGenerator {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  generateAll(): void {
    this.generateFloorTile();
    this.generateAgent();
    this.generateSourceCode();
    this.generateToolTerminal();
    this.generateToolRead();
    this.generateToolWrite();
    this.generateMcpAntenna();
    this.generateMissionBoard();
    this.generateParticle();
  }

  private px(g: Phaser.GameObjects.Graphics, x: number, y: number, color: number): void {
    g.fillStyle(color);
    g.fillRect(x, y, 1, 1);
  }

  private generateFloorTile(): void {
    const g = this.scene.add.graphics();
    // Dark cyber-grid floor tile
    const bg = 0x0d1117;
    const line = 0x1a2332;
    const dot = 0x2ea043;

    g.fillStyle(bg);
    g.fillRect(0, 0, 16, 16);

    // Grid lines
    g.fillStyle(line);
    for (let i = 0; i < 16; i++) {
      this.px(g, i, 0, line);
      this.px(g, 0, i, line);
    }

    // Circuit-like accent dots
    this.px(g, 4, 4, dot);
    this.px(g, 12, 4, dot);
    this.px(g, 4, 12, dot);
    this.px(g, 12, 12, dot);
    this.px(g, 8, 8, 0x1a3a2a);

    // Trace lines
    g.fillStyle(0x162b1e);
    for (let i = 5; i < 12; i++) this.px(g, i, 4, 0x162b1e);
    for (let i = 5; i < 12; i++) this.px(g, 4, i, 0x162b1e);

    g.generateTexture('floor_tile', 16, 16);
    g.destroy();
  }

  private generateAgent(): void {
    // Idle frame: Claude-inspired character (orange/terracotta tones)
    const body = 0xd4845a;    // Warm terracotta
    const accent = 0xf5e6d3;  // Light cream
    const eye = 0x1a1a2e;     // Dark eye
    const outline = 0x8b5e3c;

    // Frame 0: Idle
    this.generateAgentFrame('agent_idle', body, accent, eye, outline, 'idle');
    // Frame 1: Walk 1
    this.generateAgentFrame('agent_walk1', body, accent, eye, outline, 'walk1');
    // Frame 2: Walk 2
    this.generateAgentFrame('agent_walk2', body, accent, eye, outline, 'walk2');
    // Frame 3: Action
    this.generateAgentFrame('agent_action', body, accent, eye, outline, 'action');
    // Frame 4: Stun
    this.generateAgentFrame('agent_stun', body, accent, eye, outline, 'stun');
    // Frame 5: Celebrate
    this.generateAgentFrame('agent_celebrate', body, accent, eye, outline, 'celebrate');
  }

  private generateAgentFrame(
    key: string,
    body: number,
    accent: number,
    eye: number,
    outline: number,
    pose: string,
  ): void {
    const g = this.scene.add.graphics();

    // Wide square body: x=3-12 (10px wide), y=1-9 (9px tall)
    // Top and bottom outline
    for (let x = 3; x <= 12; x++) {
      this.px(g, x, 1, outline);
      this.px(g, x, 9, outline);
    }
    // Left and right outline
    for (let y = 1; y <= 9; y++) {
      this.px(g, 3, y, outline);
      this.px(g, 12, y, outline);
    }
    // Body fill
    for (let y = 2; y <= 8; y++) {
      for (let x = 4; x <= 11; x++) {
        this.px(g, x, y, body);
      }
    }

    // Eyes (2x2 white with 1x1 pupil at bottom-right)
    if (pose !== 'stun') {
      // Left eye
      this.px(g, 5, 3, accent); this.px(g, 6, 3, accent);
      this.px(g, 5, 4, accent); this.px(g, 6, 4, eye);
      // Right eye
      this.px(g, 9, 3, accent); this.px(g, 10, 3, accent);
      this.px(g, 9, 4, accent); this.px(g, 10, 4, eye);
    }

    switch (pose) {
      case 'idle':
        this.drawLegs(g, outline, body);
        break;

      case 'walk1':
        // Left leg up, right leg down
        this.px(g, 4, 10, outline); this.px(g, 5, 10, body); this.px(g, 6, 10, outline);
        this.px(g, 9, 10, outline); this.px(g, 10, 10, body); this.px(g, 11, 10, outline);
        this.px(g, 9, 11, outline); this.px(g, 10, 11, body); this.px(g, 11, 11, outline);
        break;

      case 'walk2':
        // Right leg up, left leg down
        this.px(g, 4, 10, outline); this.px(g, 5, 10, body); this.px(g, 6, 10, outline);
        this.px(g, 4, 11, outline); this.px(g, 5, 11, body); this.px(g, 6, 11, outline);
        this.px(g, 9, 10, outline); this.px(g, 10, 10, body); this.px(g, 11, 10, outline);
        break;

      case 'action':
        this.drawLegs(g, outline, body);
        // Right arm reaching out
        this.px(g, 13, 4, body); this.px(g, 14, 4, body); this.px(g, 15, 4, accent);
        this.px(g, 13, 5, body); this.px(g, 14, 5, body);
        break;

      case 'stun':
        // X eyes (red)
        this.px(g, 5, 3, 0xff4444); this.px(g, 6, 4, 0xff4444);
        this.px(g, 6, 3, 0xff4444); this.px(g, 5, 4, 0xff4444);
        this.px(g, 9, 3, 0xff4444); this.px(g, 10, 4, 0xff4444);
        this.px(g, 10, 3, 0xff4444); this.px(g, 9, 4, 0xff4444);
        this.drawLegs(g, outline, body);
        // Stars
        this.px(g, 1, 0, 0xffff00);
        this.px(g, 14, 0, 0xffff00);
        this.px(g, 0, 4, 0xffff00);
        break;

      case 'celebrate':
        this.drawLegs(g, outline, body);
        // Arms raised
        this.px(g, 2, 3, body); this.px(g, 1, 2, body); this.px(g, 0, 1, accent);
        this.px(g, 13, 3, body); this.px(g, 14, 2, body); this.px(g, 15, 1, accent);
        // Sparkles
        this.px(g, 0, 0, 0xffff00);
        this.px(g, 15, 0, 0xffff00);
        break;
    }

    g.generateTexture(key, 16, 16);
    g.destroy();
  }

  private drawLegs(
    g: Phaser.GameObjects.Graphics,
    outline: number,
    body: number,
  ): void {
    // Left leg
    this.px(g, 4, 10, outline); this.px(g, 5, 10, body); this.px(g, 6, 10, outline);
    this.px(g, 4, 11, outline); this.px(g, 5, 11, body); this.px(g, 6, 11, outline);
    // Right leg
    this.px(g, 9, 10, outline); this.px(g, 10, 10, body); this.px(g, 11, 10, outline);
    this.px(g, 9, 11, outline); this.px(g, 10, 11, body); this.px(g, 11, 11, outline);
  }

  private generateSourceCode(): void {
    const g = this.scene.add.graphics();
    const paper = 0xf0e6d2;
    const shadow = 0xc4b8a0;
    const text = 0x3d5a80;
    const outline = 0x5a4a3a;

    // Scroll / file shape
    // Top curl
    for (let x = 3; x <= 12; x++) this.px(g, x, 1, outline);
    for (let x = 4; x <= 11; x++) this.px(g, x, 2, shadow);

    // Body
    for (let y = 3; y <= 13; y++) {
      this.px(g, 3, y, outline);
      for (let x = 4; x <= 11; x++) this.px(g, x, y, paper);
      this.px(g, 12, y, outline);
    }

    // Text lines on the scroll
    for (let x = 5; x <= 10; x++) this.px(g, x, 5, text);
    for (let x = 5; x <= 9; x++) this.px(g, x, 7, text);
    for (let x = 5; x <= 11; x++) this.px(g, x, 9, text);
    for (let x = 5; x <= 8; x++) this.px(g, x, 11, text);

    // Bottom curl
    for (let x = 4; x <= 11; x++) this.px(g, x, 13, shadow);
    for (let x = 3; x <= 12; x++) this.px(g, x, 14, outline);

    g.generateTexture('source_code', 16, 16);
    g.destroy();
  }

  private generateToolTerminal(): void {
    const g = this.scene.add.graphics();
    const frame = 0x4a4a5a;
    const screen = 0x1a1a2e;
    const green = 0x2ea043;

    // Monitor frame
    for (let x = 2; x <= 13; x++) { this.px(g, x, 2, frame); this.px(g, x, 11, frame); }
    for (let y = 2; y <= 11; y++) { this.px(g, 2, y, frame); this.px(g, 13, y, frame); }

    // Screen
    for (let y = 3; y <= 10; y++) {
      for (let x = 3; x <= 12; x++) this.px(g, x, y, screen);
    }

    // Terminal prompt >_
    this.px(g, 4, 5, green); this.px(g, 5, 5, green);
    this.px(g, 7, 5, green); this.px(g, 8, 5, green); this.px(g, 9, 5, green);
    this.px(g, 4, 7, green); this.px(g, 5, 7, green);
    // Blinking cursor
    this.px(g, 7, 7, 0x4ade80);

    // Stand
    this.px(g, 7, 12, frame); this.px(g, 8, 12, frame);
    for (let x = 5; x <= 10; x++) this.px(g, x, 13, frame);

    g.generateTexture('tool_terminal', 16, 16);
    g.destroy();
  }

  private generateToolRead(): void {
    const g = this.scene.add.graphics();
    const glass = 0x87ceeb;
    const handle = 0x8b5e3c;
    const rim = 0x5a5a6a;

    // Magnifying glass lens (circle)
    for (let x = 4; x <= 10; x++) { this.px(g, x, 2, rim); this.px(g, x, 8, rim); }
    for (let y = 2; y <= 8; y++) { this.px(g, 4, y, rim); this.px(g, 10, y, rim); }

    // Glass fill
    for (let y = 3; y <= 7; y++) {
      for (let x = 5; x <= 9; x++) this.px(g, x, y, glass);
    }
    // Shine
    this.px(g, 6, 3, 0xffffff);
    this.px(g, 5, 4, 0xffffff);

    // Handle
    this.px(g, 10, 9, handle);
    this.px(g, 11, 10, handle);
    this.px(g, 12, 11, handle);
    this.px(g, 13, 12, handle);
    this.px(g, 11, 9, handle);
    this.px(g, 12, 10, handle);
    this.px(g, 13, 11, handle);

    g.generateTexture('tool_read', 16, 16);
    g.destroy();
  }

  private generateToolWrite(): void {
    const g = this.scene.add.graphics();
    const pen = 0xd4845a;
    const tip = 0x3d3d4d;
    const accent = 0xf5e6d3;

    // Pen body (diagonal)
    this.px(g, 12, 2, accent); this.px(g, 13, 2, accent);
    this.px(g, 11, 3, pen); this.px(g, 12, 3, pen);
    this.px(g, 10, 4, pen); this.px(g, 11, 4, pen);
    this.px(g, 9, 5, pen); this.px(g, 10, 5, pen);
    this.px(g, 8, 6, pen); this.px(g, 9, 6, pen);
    this.px(g, 7, 7, pen); this.px(g, 8, 7, pen);
    this.px(g, 6, 8, pen); this.px(g, 7, 8, pen);
    this.px(g, 5, 9, pen); this.px(g, 6, 9, pen);
    this.px(g, 4, 10, tip); this.px(g, 5, 10, tip);
    this.px(g, 3, 11, tip); this.px(g, 4, 11, tip);
    this.px(g, 2, 12, tip);

    // Ink marks
    this.px(g, 2, 13, 0x1a1a2e);
    this.px(g, 3, 13, 0x1a1a2e);
    this.px(g, 1, 14, 0x1a1a2e);

    g.generateTexture('tool_write', 16, 16);
    g.destroy();
  }

  private generateMcpAntenna(): void {
    const g = this.scene.add.graphics();
    const metal = 0x6a6a7a;
    const light = 0x4ade80;
    const base = 0x3d3d4d;
    const rack = 0x2a2a3a;

    // Server rack base
    for (let y = 8; y <= 14; y++) {
      for (let x = 3; x <= 12; x++) this.px(g, x, y, rack);
    }
    // Rack outline
    for (let x = 3; x <= 12; x++) { this.px(g, x, 8, base); this.px(g, x, 14, base); }
    for (let y = 8; y <= 14; y++) { this.px(g, 3, y, base); this.px(g, 12, y, base); }

    // Rack lights
    this.px(g, 5, 10, light);
    this.px(g, 7, 10, 0x4a9eff);
    this.px(g, 5, 12, light);
    this.px(g, 7, 12, 0xff6b6b);

    // Antenna pole
    this.px(g, 7, 3, metal); this.px(g, 8, 3, metal);
    this.px(g, 7, 4, metal); this.px(g, 8, 4, metal);
    this.px(g, 7, 5, metal); this.px(g, 8, 5, metal);
    this.px(g, 7, 6, metal); this.px(g, 8, 6, metal);
    this.px(g, 7, 7, metal); this.px(g, 8, 7, metal);

    // Antenna top (dish)
    for (let x = 5; x <= 10; x++) this.px(g, x, 2, metal);
    this.px(g, 4, 3, metal); this.px(g, 11, 3, metal);

    // Signal indicator
    this.px(g, 7, 1, light);
    this.px(g, 8, 1, light);

    g.generateTexture('mcp_antenna', 16, 16);
    g.destroy();
  }

  private generateMissionBoard(): void {
    const g = this.scene.add.graphics();
    const bg = 0x1a1a2e;
    const border = 0x4a9eff;

    // Board background (wide, 640px game width)
    g.fillStyle(bg);
    g.fillRect(0, 0, 600, 48);

    // Border
    g.fillStyle(border);
    g.fillRect(0, 0, 600, 2);
    g.fillRect(0, 46, 600, 2);
    g.fillRect(0, 0, 2, 48);
    g.fillRect(598, 0, 2, 48);

    // Corner accents
    this.px(g, 4, 4, 0x4ade80);
    this.px(g, 595, 4, 0x4ade80);
    this.px(g, 4, 43, 0x4ade80);
    this.px(g, 595, 43, 0x4ade80);

    g.generateTexture('mission_board', 600, 48);
    g.destroy();
  }

  private generateParticle(): void {
    const g = this.scene.add.graphics();
    g.fillStyle(0xffffff);
    g.fillRect(0, 0, 2, 2);
    g.generateTexture('particle', 2, 2);
    g.destroy();
  }
}
