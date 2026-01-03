import * as Phaser from 'phaser';

export class MainScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Arc & { body: Phaser.Physics.Arcade.Body };
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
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

  init(data: { onGameOver: (score: number) => void; onScoreUpdate: (score: number) => void }) {
    console.log('MainScene init called', data);
    this.onGameOver = data.onGameOver;
    this.onScoreUpdate = data.onScoreUpdate;
    this.score = 0;
    this.isGameOver = false;
    this.gameSpeed = 400;
    this.jumps = 0;
  }

  preload() { }

  create() {
    console.log('MainScene create called');
    const { width, height } = this.scale;

    // --- Background ---
    const bgGraphics = this.add.graphics();
    bgGraphics.fillGradientStyle(0x2d004d, 0x2d004d, 0x000000, 0x000000, 1);
    bgGraphics.fillRect(0, 0, width, height);

    // --- Ground ---
    const groundHeight = 80;
    const groundY = height - groundHeight;
    const ground = this.add.rectangle(width / 2, height - groundHeight / 2, width, groundHeight, 0x00ffff);
    this.physics.add.existing(ground, true);

    // --- Player ---
    const playerCircle = this.add.circle(150, groundY - 25, 25, 0x3399ff);
    this.physics.add.existing(playerCircle);
    this.player = playerCircle as Phaser.GameObjects.Arc & { body: Phaser.Physics.Arcade.Body };
    this.player.body.setCollideWorldBounds(true);
    this.player.body.setGravityY(1800);

    // Physics collider with ground
    this.physics.add.collider(this.player, ground, () => {
      this.jumps = 0;
    });

    // --- Groups ---
    this.obstacles = this.physics.add.group();
    this.coins = this.physics.add.group();

    // --- Controls ---
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.input.keyboard.on('keydown-SPACE', this.jump, this);
    }
    this.input.on('pointerdown', this.jump, this);

    // --- Collisions ---
    this.physics.add.collider(this.player, this.obstacles, () => this.hitObstacle(), undefined, this);
    this.physics.add.overlap(
      this.player,
      this.coins,
      (p: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile | Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody,
        c: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile | Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody) => {
        this.collectCoin(p as Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile, c as Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile);
      },
      undefined,
      this
    );

    // --- Spawners ---
    this.spawnEvent = this.time.addEvent({
      delay: 1500,
      callback: this.spawnGameObjects,
      callbackScope: this,
      loop: true
    });

    // --- Scoring ---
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

  update() {
    if (this.isGameOver) return;

    this.obstacles.getChildren().forEach((object) => {
      const obstacle = object as Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.Body };
      if (obstacle.body) {
        obstacle.body.setVelocityX(-this.gameSpeed);
      }
      if (obstacle.x < -100) obstacle.destroy();
    });

    this.coins.getChildren().forEach((object) => {
      const coin = object as Phaser.GameObjects.Arc & { body: Phaser.Physics.Arcade.Body };
      if (coin.body) {
        coin.body.setVelocityX(-this.gameSpeed);
      }
      if (coin.x < -100) coin.destroy();
    });
  }

  private jump() {
    if (this.isGameOver) return;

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
        targets: this.player,
        scaleY: 0.8,
        scaleX: 1.2,
        duration: 80,
        yoyo: true,
        ease: 'Power1'
      });
    }
  }

  private spawnGameObjects() {
    if (this.isGameOver) return;
    const { width, height } = this.scale;
    const groundY = height - 80;
    const choice = Phaser.Math.Between(0, 100);

    if (choice < 65) {
      const obstacleHeight = Phaser.Math.Between(50, 90);
      const obstacle = this.add.rectangle(width + 100, groundY - obstacleHeight / 2, 45, obstacleHeight, 0xff4444);
      this.physics.add.existing(obstacle);
      this.obstacles.add(obstacle);
      const body = obstacle.body as Phaser.Physics.Arcade.Body;
      body.setImmovable(true);
      body.setAllowGravity(false);
      body.setVelocityX(-this.gameSpeed);
    } else {
      const coinY = groundY - Phaser.Math.Between(60, 200);
      const coin = this.add.circle(width + 100, coinY, 20, 0xffcc00);
      this.physics.add.existing(coin);
      this.coins.add(coin);
      const body = coin.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setVelocityX(-this.gameSpeed);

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

  private hitObstacle() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.physics.pause();
    this.player.setFillStyle(0xff0000);
    this.spawnEvent.remove();
    this.scoreTimer.remove();
    this.cameras.main.shake(250, 0.04);

    setTimeout(() => {
      this.onGameOver(this.score);
    }, 600);
  }

  private collectCoin(p: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile, o: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile) {
    if (!(o instanceof Phaser.GameObjects.GameObject)) return;
    o.destroy();
    this.score += 100;
    this.onScoreUpdate(this.score);

    const text = this.add.text(this.player.x, this.player.y - 40, '+100', {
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
