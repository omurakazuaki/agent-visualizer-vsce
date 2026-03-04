/**
 * Data transmission effect: expanding light ripples for MCP communication.
 */
export class DataTransmitEffect {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  play(x: number, y: number): void {
    // Create multiple expanding rings
    for (let i = 0; i < 3; i++) {
      this.scene.time.delayedCall(i * 200, () => {
        this.createRipple(x, y);
      });
    }

    // Data particle stream
    for (let i = 0; i < 6; i++) {
      this.scene.time.delayedCall(i * 100, () => {
        this.createDataParticle(x, y);
      });
    }
  }

  private createRipple(x: number, y: number): void {
    const ring = this.scene.add.graphics();
    const color = 0x4a9eff;
    let radius = 8;
    const maxRadius = 60;

    const timer = this.scene.time.addEvent({
      delay: 30,
      repeat: Math.floor((maxRadius - radius) / 2),
      callback: () => {
        ring.clear();
        ring.lineStyle(1, color, 1 - radius / maxRadius);
        ring.strokeCircle(x, y, radius);
        radius += 4;
      },
    });

    this.scene.time.delayedCall(timer.delay * timer.repeatCount + 200, () => {
      ring.destroy();
    });
  }

  private createDataParticle(x: number, y: number): void {
    const colors = [0x4a9eff, 0x4ade80, 0x87ceeb];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const angle = Math.random() * Math.PI * 2;
    const dist = 10 + Math.random() * 20;

    const particle = this.scene.add.sprite(
      x + Math.cos(angle) * dist,
      y + Math.sin(angle) * dist,
      'particle',
    ).setTint(color).setScale(1);

    this.scene.tweens.add({
      targets: particle,
      y: particle.y - 30 - Math.random() * 20,
      alpha: 0,
      scale: 0.5,
      duration: 500 + Math.random() * 300,
      ease: 'Sine.easeOut',
      onComplete: () => particle.destroy(),
    });
  }
}
