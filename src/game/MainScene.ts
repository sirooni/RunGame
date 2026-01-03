import * as Phaser from 'phaser';
import runningman from '../assets/runningman.gif';
import { Point } from '../types/geometry';

export class MainScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Image;
  private playerView!: Phaser.GameObjects.DOMElement;
  private obstacles!: Phaser.Physics.Arcade.Group;
  private coins!: Phaser.Physics.Arcade.Group;
  private score: number = 0;
  private gameSpeed: number = 400;
  private isGameOver: boolean = false;
  private onGameOver!: (score: number) => void;
  private onScoreUpdate!: (score: number) => void;
  private spawnEvent!: Phaser.Time.TimerEvent;
  private scoreTimer!: Phaser.Time.TimerEvent;

  private jumps: number = 0;
  private readonly MAX_JUMPS: number = 2;

  constructor() {
    super('MainScene');
  }

  init(data: { onGameOver: (score: number) => void; onScoreUpdate: (score: number) => void }): void {
    this.onGameOver = data.onGameOver;
    this.onScoreUpdate = data.onScoreUpdate;
    this.score = 0;
    this.isGameOver = false;
    this.gameSpeed = 400;
    this.jumps = 0;
  }

  preload(): void {
  }

  create(): void {
    const { width, height } = this.scale;

    const bgGraphics = this.add.graphics();
    bgGraphics.fillGradientStyle(0x2d004d, 0x2d004d, 0x000000, 0x000000, 1);
    bgGraphics.fillRect(0, 0, width, height);

    const groundHeight = 80;
    const groundY = height - groundHeight;
    const ground = this.add.rectangle(width / 2, height - groundHeight / 2, width, groundHeight, 0x00ffff);
    this.physics.add.existing(ground, true);

    this.player = this.physics.add.image(150, groundY - 32, '');
    this.player.setVisible(false);
    if (this.player.body instanceof Phaser.Physics.Arcade.Body) {
      this.player.body.setSize(64, 64);
      this.player.setCollideWorldBounds(true);
      this.player.setGravityY(1800);
    }

    const img = document.createElement('img');
    img.src = runningman.src;
    img.style.width = '64px';
    img.style.height = '64px';
    img.style.userSelect = 'none';

    this.playerView = this.add.dom(150, groundY - 32, img);

    this.physics.add.collider(this.player, ground, () => {
      this.jumps = 0;
    });

    this.obstacles = this.physics.add.group();
    this.coins = this.physics.add.group();

    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-SPACE', this.jump, this);
    }
    this.input.on('pointerdown', this.jump, this);

    this.physics.add.collider(this.player, this.obstacles, () => this.hitObstacle(), undefined, this);
    this.physics.add.overlap(this.player, this.coins, (_player, coin) => {
      if (coin instanceof Phaser.GameObjects.GameObject) {
        this.collectCoin(coin);
      }
    }, undefined, this);

    this.spawnEvent = this.time.addEvent({
      delay: 1500,
      callback: this.spawnGameObjects,
      callbackScope: this,
      loop: true
    });

    this.scoreTimer = this.time.addEvent({
      delay: 100,
      callback: () => {
        if (!this.isGameOver) {
          this.score += 1;
          this.gameSpeed += 0.2;
          this.onScoreUpdate(this.score);
        }
      },
      loop: true
    });
  }

  update(): void {
    if (this.isGameOver) return;

    this.playerView.setPosition(this.player.x, this.player.y);

    this.obstacles.getChildren().forEach((object) => {
      if (object instanceof Phaser.GameObjects.Shape && object.body instanceof Phaser.Physics.Arcade.Body) {
        object.body.setVelocityX(-this.gameSpeed);
        if (object.x < -100) object.destroy();
      }
    });

    this.coins.getChildren().forEach((object) => {
      if (object instanceof Phaser.GameObjects.Shape && object.body instanceof Phaser.Physics.Arcade.Body) {
        object.body.setVelocityX(-this.gameSpeed);
        if (object.x < -100) object.destroy();
      }
    });
  }

  private jump(): void {
    if (this.isGameOver) return;

    if (this.player.body instanceof Phaser.Physics.Arcade.Body) {
      const playerBody = this.player.body;
      const onGround = playerBody.touching.down || playerBody.blocked.down;

      if (onGround) {
        this.jumps = 1;
        playerBody.setVelocityY(-650);
      } else if (this.jumps < this.MAX_JUMPS) {
        this.jumps++;
        playerBody.setVelocityY(-650);
      }

      if (this.jumps <= this.MAX_JUMPS) {
        this.tweens.add({
          targets: this.playerView,
          scaleY: 0.8,
          scaleX: 1.2,
          duration: 80,
          yoyo: true,
          ease: 'Power1'
        });
      }
    }
  }

  private spawnGameObjects(): void {
    if (this.isGameOver) return;
    const { width, height } = this.scale;
    const groundY = height - 80;
    const choice = Phaser.Math.Between(0, 100);

    if (choice < 65) {
      const obstacleHeight = Phaser.Math.Between(50, 90);
      const obstacle = this.add.rectangle(width + 100, groundY - obstacleHeight / 2, 45, obstacleHeight, 0xff4444);
      this.physics.add.existing(obstacle);
      this.obstacles.add(obstacle);

      if (obstacle.body instanceof Phaser.Physics.Arcade.Body) {
        obstacle.body.setImmovable(true);
        obstacle.body.setAllowGravity(false);
        obstacle.body.setVelocityX(-this.gameSpeed);
      }
    } else {
      const coinY = groundY - Phaser.Math.Between(60, 200);
      const coin = this.add.circle(width + 100, coinY, 20, 0xffcc00);
      this.physics.add.existing(coin);
      this.coins.add(coin);

      if (coin.body instanceof Phaser.Physics.Arcade.Body) {
        coin.body.setAllowGravity(false);
        coin.body.setVelocityX(-this.gameSpeed);
      }

      this.tweens.add({
        targets: coin,
        y: coinY - 10,
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }

  private hitObstacle(): void {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.physics.pause();

    const img = this.playerView.node as HTMLImageElement;
    img.style.filter = 'grayscale(100%) brightness(50%) contrast(200%)';

    this.spawnEvent.remove();
    this.scoreTimer.remove();
    this.cameras.main.shake(250, 0.04);

    this.time.delayedCall(600, () => {
      this.onGameOver(this.score);
    });
  }

  private collectCoin(coin: Phaser.GameObjects.GameObject): void {
    const playerPos: Point = { x: this.player.x, y: this.player.y };
    coin.destroy();
    this.score += 100;
    this.onScoreUpdate(this.score);

    const text = this.add.text(playerPos.x, playerPos.y - 40, '+100', {
      fontSize: '24px',
      color: '#ffcc00',
      fontStyle: 'bold'
    });

    this.tweens.add({
      targets: text,
      y: text.y - 60,
      alpha: 0,
      duration: 600,
      onComplete: () => text.destroy()
    });
  }
}
