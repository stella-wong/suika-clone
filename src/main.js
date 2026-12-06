import './style.css'
import Phaser from 'phaser';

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
    this.load.image('gumdrop', '/assets/gumdrop.png');
    this.load.image('bell', '/assets/bell.png');
    this.load.image('gingerbread', '/assets/gingerbread.png');
    this.load.image('ornament', '/assets/ornament.png');
    this.load.image('penguin', '/assets/penguin.png');
    this.load.image('bow', '/assets/bow.png');
    this.load.image('mincePie', '/assets/mincePie.png');
    this.load.image('snowman', '/assets/snowman.png');
    this.load.image('sugarCookie', '/assets/sugarCookie.png');
    this.load.image('wreath', '/assets/wreath.png');
    this.load.image('peppermint', '/assets/peppermint.png');
    this.load.image('boxBG', '/assets/box-bg.png');
  }

  create () {
    let canSpawn = true;

    let score = 0;

    const scoreLabel = this.add.text(90, 20, 'Score', {
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ffffff',
      fontFamily: 'Arial',
    }).setOrigin(0.5, 0);

    const scoreValue = this.add.text(90, 55, '0', {
      fontSize: '45px',
      fontStyle: 'bold',
      color: '#ffffff',
      fontFamily: 'Arial',
    }).setOrigin(0.5, 0);

    const boxBG = this.add.image(400, 300, 'boxBG').setScale(0.5).setInteractive();
    const bounds = boxBG.getBounds();
    const wallThickness = 22;

    // left wall
    this.matter.add.rectangle(
      bounds.left - wallThickness / 2,
      300,
      wallThickness,
      600,
      { isStatic: true }
    );

    // right wall
    this.matter.add.rectangle(
      bounds.right + wallThickness / 2,
      300,
      wallThickness,
      600,
      { isStatic: true }
    );

    // floor
    this.matter.add.rectangle(
      400,
      bounds.bottom + wallThickness / 2,
      800,
      wallThickness,
      { isStatic: true, friction: 1, frictionStatic: 1 }
    );

    // initial current object, show at top of box
    let currObject = getRandomObject();
    const currPreview = this.add.image(bounds.centerX, 0, currObject);
    currPreview.setScale(0.5);
    // follow cursor
    this.input.on('pointermove', (pointer) => {
      const newX = Phaser.Math.Clamp(pointer.x, bounds.left, bounds.right);
      currPreview.setPosition(newX, 0);
    });

    // initial next object, show at top right
    let nextObject = getRandomObject();
    const nextPreview = this.add.image(bounds.right + 100, 0, nextObject);
    nextPreview.setScale(0.5);

    // spawn current object on click
    boxBG.on('pointerdown', (pointer) => {
      if (!canSpawn) return;

      canSpawn = false;
      this.time.delayedCall(150, () => {
        const object = this.matter.add.image(pointer.x, 0, currObject);
        object.setCircle();
        object.setScale(0.5);
        object.setMass(1);
        object.setFriction(1);
        object.setFrictionStatic(1);
        object.setData('type', currObject);
        // remove current preview after drop
        currPreview.setVisible(false);

        this.time.delayedCall(500, () => {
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
          const x = Math.min(objectA.x, objectB.x);
          const y = Math.max(objectA.y, objectB.y);
          score += mergePoints[typeA];

          objectA.destroy();
          objectB.destroy();

          if (!mergeResult) return;

          const mergedObject = this.matter.add.image(x, y, mergeResult);
          mergedObject.setCircle();
          mergedObject.setScale(0.5);
          mergedObject.setMass(1);
          mergedObject.setFriction(1);
          mergedObject.setFrictionStatic(1);
          mergedObject.setData('type', mergeResult);
          scoreValue.setText(score.toString());
        }
      });
    })
  }
}

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#84d0b0',
  scale: {
    width: 800,
    height: 600,
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'matter',
    matter: {
      gravity: { y: 1 },
      debug: true,
    },
  },
  scene: GameScene,
};

const game = new Phaser.Game(config);