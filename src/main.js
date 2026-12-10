import './style.css'
import Phaser from 'phaser';

const textStyle = {
  fontFamily: 'Arial',
  fontStyle: 'bold',
  color: '#ffffff',
  stroke: '#0E9ACC',
  strokeThickness: 7,
};

// game object options
const objectOptions = [
  'gumdrop',
  'bell',
  'gingerbread',
  'ornament',
  'penguin',
];

const mergePattern = {
  'gumdrop': 'bell',
  'bell': 'gingerbread',
  'gingerbread': 'ornament',
  'ornament': 'penguin',
  'penguin': 'bow',
  'bow': 'mincePie',
  'mincePie': 'snowman',
  'snowman': 'sugarCookie',
  'sugarCookie': 'wreath',
  'wreath': 'peppermint',
};

const mergePoints = {
  'gumdrop': 1,
  'bell': 3,
  'gingerbread': 6,
  'ornament': 10,
  'penguin': 15,
  'bow': 21,
  'mincePie': 28,
  'snowman': 36,
  'sugarCookie': 45,
  'wreath': 55,
  'peppermint': 66,
};

// return random game object
function getRandomObject() {
  return objectOptions[Math.floor(Math.random() * objectOptions.length)];
}

class GameScene extends Phaser.Scene {
  preload () {
    this.load.image('gumdrop', `${import.meta.env.BASE_URL}assets/gumdrop.png`);
    this.load.image('bell', `${import.meta.env.BASE_URL}assets/bell.png`);
    this.load.image('gingerbread', `${import.meta.env.BASE_URL}assets/gingerbread.png`);
    this.load.image('ornament', `${import.meta.env.BASE_URL}assets/ornament.png`);
    this.load.image('penguin', `${import.meta.env.BASE_URL}assets/penguin.png`);
    this.load.image('bow', `${import.meta.env.BASE_URL}assets/bow.png`);
    this.load.image('mincePie', `${import.meta.env.BASE_URL}assets/mincePie.png`);
    this.load.image('snowman', `${import.meta.env.BASE_URL}assets/snowman.png`);
    this.load.image('sugarCookie', `${import.meta.env.BASE_URL}assets/sugarCookie.png`);
    this.load.image('wreath', `${import.meta.env.BASE_URL}assets/wreath.png`);
    this.load.image('peppermint', `${import.meta.env.BASE_URL}assets/peppermint.png`);
    this.load.image('gameBox', `${import.meta.env.BASE_URL}assets/gameBox.png`);
    this.load.image('bubble', `${import.meta.env.BASE_URL}assets/bubble.png`);
    this.load.image('evolutionArrow', `${import.meta.env.BASE_URL}assets/evolutionArrow.png`);
  }

  create () {
    let canSpawn = true;
    this.score = 0;

    const gameBox = this.add.image(400, 300, 'gameBox').setScale(0.5).setInteractive();
    const bounds = gameBox.getBounds();
    const wallThickness = 11;

    this.gameOverY = bounds.top - 35;
    this.isGameOver = false;

    // transparent bubbles
    this.add.image(90, 110, 'bubble').setScale(0.5);
    this.add.image(bounds.right + 100, 110, 'bubble').setScale(0.5);

    // evolution of objects
    this.add.image(bounds.right + 100, 300, 'evolutionArrow').setScale(0.5);
    this.add.image(bounds.right + 128, 253, 'gumdrop').setDisplaySize(20, 20);
    this.add.image(bounds.right + 149, 272, 'bell').setDisplaySize(20, 20);
    this.add.image(bounds.right + 155, 300, 'gingerbread').setDisplaySize(20, 20);
    this.add.image(bounds.right + 149, 328, 'ornament').setDisplaySize(20, 20);
    this.add.image(bounds.right + 128, 347, 'penguin').setDisplaySize(20, 20);
    this.add.image(bounds.right + 100, 355, 'bow').setDisplaySize(20, 20);
    this.add.image(bounds.right + 72, 347, 'mincePie').setDisplaySize(20, 20);
    this.add.image(bounds.right + 51, 328, 'snowman').setDisplaySize(20, 20);
    this.add.image(bounds.right + 45, 300, 'sugarCookie').setDisplaySize(20, 20);
    this.add.image(bounds.right + 51, 272, 'wreath').setDisplaySize(20, 20);
    this.add.image(bounds.right + 72, 253, 'peppermint').setDisplaySize(20, 20);

    // score label
    this.add.text(90, 20, 'Score', {
      ...textStyle,
      fontSize: '30px',
    }).setOrigin(0.5, 0);

    const scoreValue = this.add.text(90, 110, '0', {
      ...textStyle,
      fontSize: '30px',
    }).setOrigin(0.5, 0.5);

    // left wall
    this.matter.add.rectangle(
      bounds.left - 50 + wallThickness,
      300,
      100,
      600,
      { isStatic: true, friction: 1, frictionStatic: 1 }
    );

    // right wall
    this.matter.add.rectangle(
      bounds.right + 50 - wallThickness,
      300,
      100,
      600,
      { isStatic: true, friction: 1, frictionStatic: 1 }
    );

    // floor
    this.matter.add.rectangle(
      400,
      bounds.bottom - wallThickness / 2,
      800,
      wallThickness,
      { isStatic: true, friction: 1, frictionStatic: 1 }
    );

    // initial current object, show at top of box
    let currObject = getRandomObject();
    const currPreview = this.add.image(bounds.centerX, bounds.top + 13, currObject);
    currPreview.setScale(0.5);
    // follow cursor
    this.input.on('pointermove', (pointer) => {
      const newX = Phaser.Math.Clamp(pointer.x, bounds.left, bounds.right);
      currPreview.setPosition(newX, bounds.top + 13);
    });

    // next label
    this.add.text(bounds.right + 100, 20, 'Next', {
      ...textStyle,
      fontSize: '30px',
    }).setOrigin(0.5, 0);

    // initial next object, show at top right
    let nextObject = getRandomObject();
    const nextPreview = this.add.image(bounds.right + 100, 110, nextObject);
    nextPreview.setScale(0.5);

    // spawn current object on click
    gameBox.on('pointerdown', (pointer) => {
      if (!canSpawn) return;
      if (this.isGameOver) return;

      canSpawn = false;
      this.time.delayedCall(150, () => {
        const object = this.matter.add.image(pointer.x, bounds.top + 10, currObject);
        object.setCircle();
        object.setScale(0.5);
        object.setFriction(1);
        object.setFrictionStatic(1);
        object.setData('type', currObject);
        // remove current preview after drop
        currPreview.setVisible(false);

        this.time.delayedCall(400, () => {
          // replace current with next preview
          currObject = nextObject;
          currPreview.setTexture(currObject);
          currPreview.setVisible(true);
          // new next object preview
          nextObject = getRandomObject();
          nextPreview.setTexture(nextObject);

          canSpawn = true;
        });
      });
    });

    // sparkle puff effect when 2 objects merge
    const sparklePuff = this.make.graphics({ x: 0, y: 0, add: false });
    sparklePuff.fillStyle(0xffffff);
    sparklePuff.fillCircle(4, 4, 4);
    sparklePuff.generateTexture('sparkle', 8, 8);
    sparklePuff.destroy();

    this.mergeSparkle = this.add.particles(0, 0, 'sparkle', {
      speed: { min: 40, max: 150 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 400,
      emitting: false,
    });
    // sparkles appear in front of objects
    this.mergeSparkle.setDepth(100);

    // detect collision and merge
    this.matter.world.on('collisionstart', (event) => {
      event.pairs.forEach((pair) => {
        const objectA = pair.bodyA.gameObject;
        const objectB = pair.bodyB.gameObject;
        if (!objectA || !objectB) return;

        const typeA = objectA.getData('type');
        const typeB = objectB.getData('type');

        if (typeA == typeB) {
          const mergeResult = mergePattern[typeA];
          this.score += mergePoints[typeA];

          // merge coordinates
          const x = (objectA.x + objectB.x) / 2;
          const y = Math.max(objectA.y, objectB.y);

          objectA.destroy();
          objectB.destroy();

          if (!mergeResult) return;

          const mergedObject = this.matter.add.image(x, y, mergeResult);
          mergedObject.setCircle();
          mergedObject.setScale(0.5);
          mergedObject.setFriction(1);
          mergedObject.setFrictionStatic(1);
          mergedObject.setData('type', mergeResult);
          mergedObject.setDepth(10);

          this.mergeSparkle.explode(12, x, y);
          scoreValue.setText(this.score.toString());
        }
      });
    })
  }

  update () {
    if (this.isGameOver) return;
    this.matter.world.localWorld.bodies.forEach((body) => {
      const object = body.gameObject;
      if (!object) return;
      if (object.getBounds().top < this.gameOverY) {
        this.endGame();
      }
    });
  }

  endGame () {
    if (this.isGameOver) return;
    
    this.isGameOver = true;

    this.add.rectangle(400, 300, 250, 250, 0x0E9ACC, 1).setDepth(101);

    this.add.text(400, 220, 'Game Over!', {
      ...textStyle,
      fontSize: '30px',
    }).setOrigin(0.5).setDepth(102);

    this.add.text(400, 260, 'Your Score:', {
      ...textStyle,
      fontSize: '20px',
    }).setOrigin(0.5).setDepth(102);

    this.add.text(400, 300, this.score.toString(), {
      ...textStyle,
      fontSize: '30px',
    }).setOrigin(0.5).setDepth(102);

    const playAgain = this.add.text(400, 360, 'Play Again', {
      ...textStyle,
      fontSize: '20px',
      backgroundColor: '#BDDFED',
      padding: { x: 20, y: 12 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(102);

    playAgain.on('pointerdown', () => {
      this.scene.restart();
    });
  }
}

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#a1e0c6',
  scale: {
    width: 800,
    height: 560,
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_HORIZONTALLY,
  },
  physics: {
    default: 'matter',
    matter: {
      gravity: { y: 1 },
      debug: false,
    },
  },
  scene: GameScene,
};

const game = new Phaser.Game(config);