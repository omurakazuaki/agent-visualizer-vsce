/**
 * Success effect: green checkmark flash + particle burst.
 */
export class SuccessEffect {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  play(x: number, y: number): void {
    // Checkmark text
    const check = this.scene.add.text(x, y - 40, 'SUCCESS', {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#4ade80',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: check,
      y: y - 80,
      alpha: 0,
      duration: 1200,
      ease: 'Sine.easeOut',
      onComplete: () => check.destroy(),
    });

    // Green particle burst
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const particle = this.scene.add.sprite(x, y, 'particle')
        .setTint(0x4ade80)
        .setScale(1);

      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 40,
        y: y + Math.sin(angle) * 40,
        alpha: 0,
        scale: 0,
        duration: 600,
        ease: 'Sine.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }
}
