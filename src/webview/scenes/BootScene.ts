import { SpriteGenerator } from '../generators/SpriteGenerator';

/**
 * Boot scene: generates all textures programmatically then transitions to MainScene.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    const generator = new SpriteGenerator(this);
    generator.generateAll();

    // Create walk animation
    this.anims.create({
      key: 'agent_walk',
      frames: [
        { key: 'agent_walk1' },
        { key: 'agent_walk2' },
      ],
      frameRate: 4,
      repeat: -1,
    });

    this.scene.start('MainScene');
  }
}
