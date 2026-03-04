/**
 * Failure effect: red explosion, smoke particles, screen shake.
 */
export class FailureEffect {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  play(x: number, y: number): void {
    // Error text
    const errorText = this.scene.add.text(x, y - 40, 'FAILED', {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#ff6b6b',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: errorText,
      y: y - 80,
      alpha: 0,
      duration: 1200,
      ease: 'Sine.easeOut',
      onComplete: () => errorText.destroy(),
    });

    // Explosion particles (red/orange)
    const colors = [0xff6b6b, 0xff9f43, 0xfeca57, 0xff4444];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.5;
      const speed = 30 + Math.random() * 30;
      const color = colors[Math.floor(Math.random() * colors.length)];

      const particle = this.scene.add.sprite(x, y, 'particle')
        .setTint(color)
        .setScale(1 + Math.random());

      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        scale: 0,
        duration: 400 + Math.random() * 400,
        ease: 'Sine.easeOut',
        onComplete: () => particle.destroy(),
      });
    }

    // Camera shake
    this.scene.cameras.main.shake(200, 0.005);
  }
}
