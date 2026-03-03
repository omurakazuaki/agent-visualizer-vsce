/**
 * Mission board UI element displayed at the top of the screen.
 * Shows current task text with a typewriter effect.
 */
export class MissionBoard extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Sprite;
  private titleText: Phaser.GameObjects.Text;
  private missionText: Phaser.GameObjects.Text;
  private typewriterTimer: Phaser.Time.TimerEvent | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);

    this.bg = scene.add.sprite(0, 0, 'mission_board').setScale(1.5, 1.2);
    this.add(this.bg);
    this.bg.setAlpha(0.9);

    this.titleText = scene.add.text(-140, -8, 'MISSION', {
      fontSize: '8px',
      fontFamily: 'monospace',
      color: '#4ade80',
      fontStyle: 'bold',
    });
    this.add(this.titleText);

    this.missionText = scene.add.text(-100, -8, '', {
      fontSize: '8px',
      fontFamily: 'monospace',
      color: '#e0e0e0',
      wordWrap: { width: 240 },
    });
    this.add(this.missionText);
  }

  showMission(text?: string): void {
    if (!text) return;

    // Truncate long missions
    const displayText = text.length > 60 ? text.slice(0, 57) + '...' : text;

    // Flash the board
    this.scene.tweens.add({
      targets: this.bg,
      alpha: 1,
      duration: 200,
      yoyo: true,
      repeat: 1,
      onComplete: () => this.bg.setAlpha(0.9),
    });

    // Typewriter effect
    this.missionText.setText('');
    let charIndex = 0;

    if (this.typewriterTimer) this.typewriterTimer.destroy();
    this.typewriterTimer = this.scene.time.addEvent({
      delay: 30,
      repeat: displayText.length - 1,
      callback: () => {
        this.missionText.setText(displayText.slice(0, ++charIndex));
      },
    });
  }

  clear(): void {
    if (this.typewriterTimer) {
      this.typewriterTimer.destroy();
      this.typewriterTimer = null;
    }

    this.scene.tweens.add({
      targets: this.missionText,
      alpha: 0,
      duration: 500,
      onComplete: () => {
        this.missionText.setText('');
        this.missionText.setAlpha(1);
      },
    });
  }
}
