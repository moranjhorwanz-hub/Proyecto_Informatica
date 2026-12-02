export const goalStageTexture = 'goal-stage';

export function createGoalEntrance(scene, x) {
  scene.add.image(x, 620, goalStageTexture).setOrigin(.5, 1)
    .setDisplaySize(250, 141).setTint(0x9b7972);
  scene.add.text(x, 468, 'META', {
    fontFamily: 'Arial', fontSize: '20px', fontStyle: 'bold', color: '#ffe3a4',
    backgroundColor: '#381023', padding: { x: 10, y: 4 },
  }).setOrigin(.5, 1);
}

export function playGoalCelebration(scene, onComplete) {
  const camera = scene.cameras.main;
  const { width, height } = camera;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const stage = scene.add.container(0, 0).setName('goal-celebration').setScrollFactor(0).setDepth(120);
  const backdrop = scene.add.image(0, 0, goalStageTexture).setOrigin(0)
    .setDisplaySize(width, height);
  const dimmer = scene.add.rectangle(0, 0, width, height, 0x16091c, .63).setOrigin(0);
  const { prefix } = scene.player;
  const hero = scene.add.sprite(width * .14, height * .81, `${prefix}-walk-0`)
    .setOrigin(.5, 1).setScale(1.6);
  const message = scene.add.text(width / 2, height * .26, '¡Nivel completado!', {
    fontFamily: 'Arial', fontSize: '52px', fontStyle: 'bold', color: '#fff3c6',
    stroke: '#4e1425', strokeThickness: 9,
  }).setOrigin(.5).setVisible(false);
  stage.add([backdrop, dimmer, hero, message]);

  const entranceDuration = 900;
  const danceDuration = 2000;
  const startingX = hero.x;
  const walk = scene.time.delayedCall(entranceDuration, () => {
    stopEntrance();
    hero.setX(width / 2).play(`${prefix}-dance`);
    message.setVisible(true);
    scene.time.delayedCall(danceDuration, onComplete);
  });
  const moveHero = () => {
    hero.setX(startingX + (width / 2 - startingX) * walk.getProgress());
    dimmer.setAlpha(reducedMotion ? 0 : .63 * Math.max(0, 1 - walk.elapsed / 440));
  };
  const stopEntrance = () => {
    scene.events.off('update', moveHero);
    scene.events.off('shutdown', stopEntrance);
  };
  scene.events.on('update', moveHero);
  scene.events.once('shutdown', stopEntrance);
  const stopApplause = scene.services.audio.playApplause((entranceDuration + danceDuration) / 1000);
  if (stopApplause) scene.events.once('shutdown', stopApplause);
  hero.play(`${prefix}-walk`);
}
