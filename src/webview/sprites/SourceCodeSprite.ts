/**
 * Source code object sprite — represents a file the agent reads/writes.
 * Displays the filename above the sprite.
 */
export class SourceCodeSprite extends Phaser.GameObjects.Container {
  private sprite: Phaser.GameObjects.Sprite;
  private label: Phaser.GameObjects.Text;
  private glowTween: Phaser.Tweens.Tween | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number, fileName?: string) {
    super(scene, x, y);
    scene.add.existing(this);

    this.sprite = scene.add.sprite(0, 0, 'source_code').setScale(4);
    this.add(this.sprite);

    const displayName = fileName
      ? fileName.split('/').pop()?.slice(0, 16) ?? 'file'
      : 'file';

    this.label = scene.add.text(0, -40, displayName, {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#a0c4ff',
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.label);

    // Appear animation
    this.setAlpha(0);
    this.setScale(0.5);
    scene.tweens.add({
      targets: this,
      alpha: 1,
      scale: 1,
      duration: 300,
      ease: 'Back.easeOut',
    });
  }

  highlight(): void {
    if (this.glowTween) return;
    this.glowTween = this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.6,
      duration: 300,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        this.sprite.setAlpha(1);
        this.glowTween = null;
      },
    });
  }

  updateFileName(fileName: string): void {
    const displayName = fileName.split('/').pop()?.slice(0, 16) ?? 'file';
    this.label.setText(displayName);
  }

  fadeOut(onComplete?: () => void): void {
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scale: 0.5,
      duration: 300,
      onComplete: () => {
        if (onComplete) onComplete();
        this.destroy();
      },
    });
  }
}
