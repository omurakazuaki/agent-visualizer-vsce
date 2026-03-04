/**
 * MCP (Model Context Protocol) antenna/server rack sprite.
 * Represents external communication endpoints.
 */
export class McpSprite extends Phaser.GameObjects.Container {
  private sprite: Phaser.GameObjects.Sprite;
  private label: Phaser.GameObjects.Text;
  private signalGraphics: Phaser.GameObjects.Graphics;
  private transmitting = false;
  private signalTimer: Phaser.Time.TimerEvent | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);

    this.sprite = scene.add.sprite(0, 0, 'mcp_antenna').setScale(4);
    this.add(this.sprite);

    this.label = scene.add.text(0, 44, 'MCP', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#7a8a9a',
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.label);

    // Signal rings graphics (drawn above the antenna)
    this.signalGraphics = scene.add.graphics();
    this.add(this.signalGraphics);
  }

  highlight(): void {
    this.startTransmit();
  }

  startTransmit(): void {
    if (this.transmitting) return;
    this.transmitting = true;

    // Glow the antenna
    this.sprite.setTint(0x4ade80);

    // Signal pulse rings
    let ring = 0;
    this.signalTimer = this.scene.time.addEvent({
      delay: 300,
      repeat: 5,
      callback: () => {
        this.drawSignalRing(ring);
        ring++;
      },
    });
  }

  stopTransmit(): void {
    this.transmitting = false;
    this.sprite.clearTint();
    this.signalGraphics.clear();
    if (this.signalTimer) {
      this.signalTimer.destroy();
      this.signalTimer = null;
    }
  }

  private drawSignalRing(index: number): void {
    const radius = 16 + index * 12;
    const alpha = 1 - index * 0.15;

    const circle = this.scene.add.graphics();
    circle.lineStyle(1, 0x4ade80, alpha);
    circle.strokeCircle(0, -40, radius);
    this.add(circle);

    this.scene.tweens.add({
      targets: circle,
      alpha: 0,
      duration: 600,
      onComplete: () => circle.destroy(),
    });
  }
}
