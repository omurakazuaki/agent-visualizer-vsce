type AgentAnimState = 'idle' | 'walk' | 'action' | 'stun' | 'celebrate';

/**
 * The main agent character sprite with state-driven animations.
 */
export class AgentSprite extends Phaser.GameObjects.Sprite {
  private currentState: AgentAnimState = 'idle';
  private moveTarget: { x: number; y: number } | null = null;
  private onArrival: (() => void) | null = null;
  private homeX: number;
  private homeY: number;
  private idleTimer: Phaser.Time.TimerEvent | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'agent_idle');
    scene.add.existing(this);
    this.setScale(2);
    this.homeX = x;
    this.homeY = y;

    // Idle breathing animation
    this.startIdleAnimation();
  }

  private startIdleAnimation(): void {
    if (this.idleTimer) this.idleTimer.destroy();
    this.idleTimer = this.scene.time.addEvent({
      delay: 1500,
      loop: true,
      callback: () => {
        if (this.currentState === 'idle') {
          this.scene.tweens.add({
            targets: this,
            y: this.y - 2,
            duration: 400,
            yoyo: true,
            ease: 'Sine.easeInOut',
          });
        }
      },
    });
  }

  moveTo(targetX: number, targetY: number, onComplete?: () => void): void {
    this.currentState = 'walk';
    this.setTexture('agent_walk1');

    // Walk animation via tween between textures
    const walkTimer = this.scene.time.addEvent({
      delay: 200,
      loop: true,
      callback: () => {
        if (this.currentState !== 'walk') {
          walkTimer.destroy();
          return;
        }
        this.setTexture(this.texture.key === 'agent_walk1' ? 'agent_walk2' : 'agent_walk1');
      },
    });

    // Flip sprite based on direction
    this.setFlipX(targetX < this.x);

    this.scene.tweens.add({
      targets: this,
      x: targetX,
      y: targetY,
      duration: Math.max(300, Math.hypot(targetX - this.x, targetY - this.y) * 3),
      ease: 'Sine.easeInOut',
      onComplete: () => {
        walkTimer.destroy();
        this.setFlipX(false);
        if (onComplete) onComplete();
      },
    });
  }

  doAction(): void {
    this.currentState = 'action';
    this.setTexture('agent_action');

    // Bobbing action animation
    this.scene.tweens.add({
      targets: this,
      y: this.y - 1,
      duration: 200,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
    });
  }

  celebrate(): void {
    this.currentState = 'celebrate';
    this.setTexture('agent_celebrate');

    // Jump celebration
    this.scene.tweens.add({
      targets: this,
      y: this.y - 10,
      duration: 300,
      yoyo: true,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.time.delayedCall(500, () => {
          this.returnHome();
        });
      },
    });
  }

  takeDamage(): void {
    this.currentState = 'stun';
    this.setTexture('agent_stun');

    // Shake effect
    const origX = this.x;
    this.scene.tweens.add({
      targets: this,
      x: origX - 3,
      duration: 50,
      yoyo: true,
      repeat: 5,
      onComplete: () => {
        this.x = origX;
        // Flash red
        this.setTint(0xff4444);
        this.scene.time.delayedCall(300, () => {
          this.clearTint();
          this.scene.time.delayedCall(500, () => {
            this.returnHome();
          });
        });
      },
    });
  }

  goIdle(): void {
    this.currentState = 'idle';
    this.setTexture('agent_idle');
    this.clearTint();
  }

  returnHome(): void {
    if (Math.abs(this.x - this.homeX) < 2 && Math.abs(this.y - this.homeY) < 2) {
      this.x = this.homeX;
      this.y = this.homeY;
      this.goIdle();
      return;
    }

    this.moveTo(this.homeX, this.homeY, () => {
      this.goIdle();
    });
  }

  getState(): AgentAnimState {
    return this.currentState;
  }
}
