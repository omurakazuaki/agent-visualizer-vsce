type ToolType = 'terminal' | 'read' | 'write';

const TEXTURE_MAP: Record<ToolType, string> = {
  terminal: 'tool_terminal',
  read: 'tool_read',
  write: 'tool_write',
};

const LABEL_MAP: Record<ToolType, string> = {
  terminal: 'TERMINAL',
  read: 'READ',
  write: 'WRITE',
};

/**
 * Tool object sprite — workbench items the agent interacts with.
 */
export class ToolSprite extends Phaser.GameObjects.Container {
  private sprite: Phaser.GameObjects.Sprite;
  private label: Phaser.GameObjects.Text;
  private highlightTween: Phaser.Tweens.Tween | null = null;
  readonly toolType: ToolType;

  constructor(scene: Phaser.Scene, x: number, y: number, toolType: ToolType) {
    super(scene, x, y);
    scene.add.existing(this);
    this.toolType = toolType;

    this.sprite = scene.add.sprite(0, 0, TEXTURE_MAP[toolType]).setScale(2);
    this.add(this.sprite);

    this.label = scene.add.text(0, 20, LABEL_MAP[toolType], {
      fontSize: '7px',
      fontFamily: 'monospace',
      color: '#7a8a9a',
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.label);
  }

  highlight(): void {
    if (this.highlightTween) return;
    this.sprite.setTint(0x4ade80);
    this.highlightTween = this.scene.tweens.add({
      targets: this.sprite,
      scaleX: 2.3,
      scaleY: 2.3,
      duration: 200,
      yoyo: true,
      repeat: 1,
      onComplete: () => {
        this.sprite.clearTint();
        this.sprite.setScale(2);
        this.highlightTween = null;
      },
    });
  }
}
