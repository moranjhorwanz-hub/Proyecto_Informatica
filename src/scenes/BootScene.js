import Phaser from 'phaser';
import { preloadPlayerSprites, registerPlayerSprites } from '../entities/playerSprites.js';
import { preloadParallaxScenery } from '../visuals/parallaxScenery.js';
import { preloadSpringSprites, registerSpringEffects } from '../visuals/springEnemies.js';
import { preloadClubSprites, registerClubTextures } from '../visuals/clubEnemies.js';
import { preloadBossHealthBar } from '../visuals/bossHealthBar.js';
import { preloadThrillerSprites } from '../visuals/thrillerEnemies.js';
import { preloadGangSprites } from '../visuals/gangEnemies.js';
import { preloadMicrophones, registerMicrophones } from '../visuals/microphonePickups.js';
import { registerVinylPickup } from '../visuals/vinylPickup.js';
import { goalStageTexture } from '../visuals/goalStage.js';

const loadingAnimationDuration = 3750;

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const loadingScreen = document.getElementById('game-loading');
    const loadingImage = loadingScreen.querySelector('img');
    this.loadingScreen = loadingScreen;
    this.loadingAnimationEnd = loadingImage.decode().then(
      () => performance.now() + loadingAnimationDuration,
      () => 0,
    );

    preloadPlayerSprites(this);
    preloadParallaxScenery(this);
    preloadSpringSprites(this);
    preloadClubSprites(this);
    preloadThrillerSprites(this);
    preloadGangSprites(this);
    preloadBossHealthBar(this);
    preloadMicrophones(this);
    this.load.image('chest', `${import.meta.env.BASE_URL}assets/cofre.png`);
    this.load.image('pixel-shield', `${import.meta.env.BASE_URL}assets/escudo-16bit.png`);
    this.load.image('player-snowflake', `${import.meta.env.BASE_URL}assets/copo-transparente.png`);
    this.load.image('golden-hat', `${import.meta.env.BASE_URL}assets/sombrero-dorado.png`);
    this.load.image('player-health-hud', `${import.meta.env.BASE_URL}assets/vida%20del%20personaje.png`);
    this.load.image('neon-spikes', `${import.meta.env.BASE_URL}assets/neon-spikes.png`);
    this.load.image('campaign-atlas', `${import.meta.env.BASE_URL}assets/backgrounds/campaign-atlas.png`);
    this.load.image('spring-menu', `${import.meta.env.BASE_URL}assets/backgrounds/spring-menu.png`);
    this.load.image('summer-menu', `${import.meta.env.BASE_URL}assets/backgrounds/summer-menu.png`);
    this.load.image('autumn-menu', `${import.meta.env.BASE_URL}assets/backgrounds/autumn-menu.png`);
    this.load.image('christmas-menu', `${import.meta.env.BASE_URL}assets/backgrounds/christmas-menu.png`);
    this.load.image('level-select', `${import.meta.env.BASE_URL}assets/backgrounds/level-select.jpg`);
    this.load.image('game-over', `${import.meta.env.BASE_URL}assets/game-over-dance.png`);
    this.load.image('victory-city', `${import.meta.env.BASE_URL}assets/backgrounds/victory-city.png`);
    this.load.image(goalStageTexture, `${import.meta.env.BASE_URL}assets/backgrounds/goal-stage.jpg`);
  }

  create() {
    registerPlayerSprites(this);
    registerSpringEffects(this);
    registerClubTextures(this, Phaser.Textures.FilterMode.NEAREST);
    registerMicrophones(this);
    registerVinylPickup(this);
    // Use six spikes from the strip so the tips stay distinct at gameplay scale.
    this.textures.get('neon-spikes').add('trap', 0, 180, 249, 731, 254);
    this.showMenu();
  }

  async showMenu() {
    // Let the game open if an unusually slow request holds up the splash image.
    let imageTimeout;
    const animationEnd = await Promise.race([
      this.loadingAnimationEnd,
      new Promise(resolve => { imageTimeout = window.setTimeout(() => resolve(0), 1500); }),
    ]);
    window.clearTimeout(imageTimeout);
    const remaining = animationEnd - performance.now();
    const finishLoading = () => {
      this.loadingScreen.remove();
      this.scene.start('Menu');
    };
    if (remaining > 0) this.time.delayedCall(remaining, finishLoading);
    else finishLoading();
  }
}
