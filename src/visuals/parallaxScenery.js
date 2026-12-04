import { addPixelSmoke } from './pixelSmoke.js';

// Each plane has its own crop and screen-space placement. The silhouettes
// overlap vertically so nearer scenery hides the base of the layer behind it.
const planes = [
  { speed: .035, scaleX: .83, top: -8, bottom: 212 },
  { speed: .13, scaleX: .78, top: 148, bottom: 412 },
  { speed: .31, scaleX: .86, top: 316, bottom: 551 },
  { speed: .56, scaleX: .94, top: 491, bottom: 625 },
  { speed: .84, scaleX: 1, top: 570, bottom: 724 },
];
const stages = {
  1: {
    folder: 'billie-jean',
    layers: [
      '01_Cielo_Estrellas_Luna', '02_Rascacielos_Iluminados', '03_Fachadas_Anuncios_Neon',
      '04_Farolas_Escaparates_Aceras', '05_Reflejos_Humo_Detalles',
    ],
    rows: [[0, 146], [146, 280], [289, 445], [452, 593], [592, 717]],
    facadeBottom: 588,
    atmosphere: [0x06091f, 0x171335, 0x111029],
    pavement: [4, 718, 661, 158, 55],
    foundation: 0x141333,
    trim: 0x818cf1,
  },
  2: {
    folder: 'smooth-criminal',
    layers: [
      '01_Cielo_Luna_Nubes', '02_Edificios_Antiguos_Chimeneas', '03_Hoteles_Teatro_Club_Jazz',
      '04_Farolas_Puertas_Escaleras', '05_Humo_Carteles_Cables',
    ],
    rows: [[0, 148], [146, 299], [299, 495], [497, 601], [601, 724]],
    foreground: {
      top: 505, bottom: 628,
      vents: [
        { x: 473, height: 12, bounds: [449, 646, 0, 110] },
        { x: 1080, height: 12, bounds: [1061, 1194, 17, 111] },
        { x: 1549, height: 35, bounds: [1528, 1707, 0, 85] },
      ],
    },
    atmosphere: [0x091322, 0x252237, 0x161722],
    pavement: [3, 320, 562, 130, 28],
    foundation: 0x21202a,
    trim: 0xc0a17e,
    drawMovingPlatform: drawTheaterPlatform,
  },
  3: {
    folder: 'thriller',
    layers: ['cielo', 'ciudad', 'mansiones', 'cementerio', 'sendero'],
    rows: [[244, 642], [329, 611], [240, 709], [294, 700], [305, 700]],
    insets: [12, 25, 0, 0, 0],
    skylineFade: 90,
    planes: [
      { speed: 0, scaleX: .78, top: -4, bottom: 383 },
      { speed: .12, scaleX: .83, top: 317, bottom: 496 },
      { speed: .28, scaleX: .86, top: 325, bottom: 561 },
      { speed: .48, scaleX: .94, top: 434, bottom: 607 },
      { speed: .73, scaleX: 1, top: 514, bottom: 623 },
    ],
    atmosphere: [0x060e22, 0x152438, 0x161919],
    pavement: [4, 720, 668, 95, 26],
    foundation: 0x272727,
    trim: 0x7d8c65,
    drawMovingPlatform: drawGraveyardPlatform,
  },
  4: {
    folder: 'bad',
    layers: [
      '01_Cielo_Luna_Nubes', '02_Skyline_Nueva_York', '03_Edificios_Anuncios',
      '05_Cables_Tuberias_Humo', '04_Metro_Aceras_Contenedores',
    ],
    rows: [[120, 265], [228, 413], [368, 568], [573, 735], [573, 747]],
    insets: [0, 16, 18, 8, 18],
    planes: [
      { speed: 0, scaleX: .76, top: 88, bottom: 232 },
      { speed: .12, scaleX: .81, top: 210, bottom: 443 },
      { speed: .29, scaleX: .86, top: 345, bottom: 593 },
      { speed: .51, scaleX: .93, top: 470, bottom: 591 },
      { speed: .75, scaleX: 1, top: 461, bottom: 622 },
    ],
    // Overlap adjacent tiles to cover pixel rounding during camera movement.
    tileOverlap: 1,
    atmosphere: [0x060e20, 0x263b55, 0x20293a],
    pavement: [4, 1128, 732, 124, 14],
    fullHeightPavement: true,
    foundation: 0x263247,
    trim: 0x788ea4,
    drawMovingPlatform: drawSubwayPlatform,
  },
  5: {
    folder: 'beat-it',
    layers: ['cielo', 'horizonte', 'fabrica', 'patio', 'tuberias'],
    rows: [[171, 551], [250, 475], [228, 596], [229, 537], [418, 724]],
    insets: [16, 30, 14, 16, 2],
    skyFade: 85,
    skylineFade: 76,
    planes: [
      { speed: 0, scaleX: .6, top: -2, bottom: 247 },
      { speed: .12, scaleX: .78, top: 164, bottom: 491 },
      { speed: .3, scaleX: .82, top: 288, bottom: 571 },
      { speed: .54, scaleX: .89, top: 411, bottom: 609 },
      { speed: .76, scaleX: .94, top: 474, bottom: 623 },
    ],
    tileOverlap: 1,
    atmosphere: [0x150b11, 0x471c22, 0x302228],
    pavement: [4, 1202, 701, 154, 21],
    fullHeightPavement: true,
    foundation: 0x2f2329,
    trim: 0xb47657,
    drawMovingPlatform: drawFactoryPlatform,
  },
};
const layerKey = (stage, index) => `${stage.folder}-layer-${index + 1}`;
const pavementFrame = 'pavement';

export function preloadParallaxScenery(scene) {
  for (const stage of Object.values(stages)) {
    stage.layers.forEach((name, index) => {
      scene.load.image(layerKey(stage, index), `${import.meta.env.BASE_URL}assets/backgrounds/${stage.folder}/${name}.png`);
    });
  }
}

export function hasParallaxScenery(levelId) {
  return Object.hasOwn(stages, levelId);
}

function atmosphereTexture(scene, stage) {
  const key = `${stage.folder}-atmosphere`;
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, 2, 720);
  const context = texture.getContext();
  const gradient = context.createLinearGradient(0, 0, 0, 720);
  stage.atmosphere.forEach((color, index) => {
    gradient.addColorStop([0, 2 / 3, 1][index], `#${color.toString(16).padStart(6, '0')}`);
  });
  context.fillStyle = gradient;
  context.fillRect(0, 0, 2, 720);
  texture.refresh();
  return key;
}

function foregroundTexture(scene, sourceKey, firstRow, height, vents) {
  const key = `${sourceKey}-foreground`;
  if (scene.textures.exists(key)) return key;

  const source = scene.textures.get(sourceKey).getSourceImage();
  const texture = scene.textures.createCanvas(key, source.width, height);
  const context = texture.getContext();
  context.drawImage(source, 0, firstRow, source.width, height, 0, 0, source.width, height);

  // Clear the baked smoke while retaining the dark cables and vent bases.
  for (const { bounds: [left, right, top, bottom] } of vents) {
    const width = right - left;
    const pixels = context.getImageData(left, top, width, bottom - top);
    const { data } = pixels;
    for (let offset = 0; offset < data.length; offset += 4) {
      const brightness = Math.min(data[offset], data[offset + 1], data[offset + 2]);
      const smoke = Math.max(0, Math.min(1, (brightness - 32) / 30));
      data[offset + 3] *= 1 - smoke;
    }
    context.putImageData(pixels, left, top);
  }
  texture.refresh();
  return key;
}

function fadedLayerTexture(scene, sourceKey, edgeRow, fadeHeight) {
  const key = `${sourceKey}-faded`;
  if (scene.textures.exists(key)) return key;
  const source = scene.textures.get(sourceKey).getSourceImage();
  const texture = scene.textures.createCanvas(key, source.width, source.height);
  const context = texture.getContext();
  context.drawImage(source, 0, 0);
  const fade = context.createLinearGradient(0, edgeRow, 0, edgeRow + fadeHeight);
  fade.addColorStop(0, 'rgba(0, 0, 0, 0)');
  fade.addColorStop(1, 'black');
  context.globalCompositeOperation = 'destination-in';
  context.fillStyle = fade;
  context.fillRect(0, 0, source.width, source.height);
  texture.refresh();
  return key;
}

export function thrillerPreviewTexture(scene) {
  const key = 'thriller-preview';
  if (scene.textures.exists(key)) return key;
  const stage = stages[3];
  const texture = scene.textures.createCanvas(key, 320, 180);
  const context = texture.getContext();
  context.scale(.25, .25);
  const atmosphere = scene.textures.get(atmosphereTexture(scene, stage)).getSourceImage();
  context.drawImage(atmosphere, 0, 0, 1280, 720);
  stage.planes.forEach(({ scaleX, top, bottom }, index) => {
    const [firstRow, lastRow] = stage.rows[index];
    const inset = stage.insets[index];
    const sourceKey = layerKey(stage, index);
    const key = index === 1 ? fadedLayerTexture(scene, sourceKey, firstRow, stage.skylineFade) : sourceKey;
    const source = scene.textures.get(key).getSourceImage();
    const width = source.width - inset * 2;
    context.drawImage(source, inset, firstRow, width, lastRow - firstRow, 0, top, width * scaleX, bottom - top);
  });
  // Crop the preview at the walking surface to feature the scenery.
  texture.add('scenery', 0, 0, 0, 320, 155);
  texture.refresh();
  return key;
}

export function drawParallaxScenery(scene, courseWidth, gaps) {
  const stage = stages[scene.level.id];
  const camera = scene.cameras.main;
  scene.add.image(0, 0, atmosphereTexture(scene, stage)).setOrigin(0)
    .setDisplaySize(camera.width, camera.height).setScrollFactor(0).setDepth(-6);

  const streetHeight = camera.height - 620;
  const key = getPavementKey(scene, stage);
  const frame = scene.textures.get(key).get(pavementFrame);
  const streetSectionWidth = 48 * 32;
  const drawStreet = (start, end) => {
    scene.add.rectangle(start, 620, end - start, streetHeight, stage.foundation).setOrigin(0).setDepth(-1);
    for (let x = start; x < end; x += streetSectionWidth) {
      scene.add.tileSprite(x, 620, Math.min(streetSectionWidth, end - x), streetHeight, key, pavementFrame)
        .setOrigin(0).setDepth(-1).setAlpha(.6)
        .setTileScale(
          stage.fullHeightPavement ? 1 : 48 / frame.width,
          stage.fullHeightPavement ? streetHeight / frame.height : 24 / frame.height,
        );
    }
  };
  let streetStart = 0;
  for (const [x, width] of gaps) {
    drawStreet(streetStart, x);
    streetStart = x + width;
  }
  drawStreet(streetStart, courseWidth);

  const layerPlanes = stage.planes ?? planes;
  for (const [index, { speed, scaleX, top, bottom }] of layerPlanes.entries()) {
    const [firstRow, lastRow] = stage.rows[index];
    const height = lastRow - firstRow;
    const foreground = index === layerPlanes.length - 1 ? stage.foreground : undefined;
    const sourceKey = layerKey(stage, index);
    let key = sourceKey;
    if (foreground) key = foregroundTexture(scene, sourceKey, firstRow, height, foreground.vents);
    if (index === 0 && stage.skyFade) key = fadedLayerTexture(scene, sourceKey, lastRow, -stage.skyFade);
    if (index === 1 && stage.skylineFade) key = fadedLayerTexture(scene, sourceKey, firstRow, stage.skylineFade);
    const texture = scene.textures.get(key);
    const inset = stage.insets?.[index] ?? (index === 0 || foreground ? 0 : 16);
    const width = texture.get().width - inset * 2;
    if (!texture.has('plane')) texture.add('plane', 0, inset, foreground ? 0 : firstRow, width, height);
    const tileWidth = width * scaleX - (stage.tileOverlap ?? 0);
    const planeTop = foreground?.top ?? top;
    const planeBottom = foreground?.bottom ?? (index === 2 ? stage.facadeBottom ?? bottom : bottom);
    const depth = index - layerPlanes.length;
    const visibleEnd = camera.width + Math.max(0, courseWidth - camera.width) * speed + 1;
    for (let x = 0; x < visibleEnd; x += tileWidth) {
      scene.add.image(x, planeTop, key, 'plane').setOrigin(0).setScale(scaleX, (planeBottom - planeTop) / height)
        .setScrollFactor(speed, 0).setDepth(depth);
      foreground?.vents.forEach((vent, ventIndex) => {
        addPixelSmoke(scene, x + vent.x * scaleX, planeBottom - vent.height, speed, depth, ventIndex);
      });
    }
  }
}

function getPavementKey(scene, stage) {
  const [layer, ...bounds] = stage.pavement;
  const sourceKey = layerKey(stage, layer);
  const key = `${stage.folder}-pavement`;
  if (scene.textures.exists(key)) return key;
  const [x, y, width, height] = bounds;
  const source = scene.textures.get(sourceKey).getSourceImage();
  const texture = scene.textures.createCanvas(key, width, height);
  texture.getContext().drawImage(source, x, y, width, height, 0, 0, width, height);
  texture.add(pavementFrame, 0, 0, 0, width, height);
  texture.refresh();
  return key;
}

export function drawRecessedStreet(scene, x, width) {
  const stage = stages[scene.level.id];
  const top = 620, lowerStreet = 661, depth = lowerStreet - top;
  const floorHeight = 720 - lowerStreet;
  const trim = stage?.trim ?? scene.level.accent;
  scene.add.rectangle(x, top, width, depth, 0x090e1b, .55).setOrigin(0);
  scene.add.rectangle(x, lowerStreet, width, floorHeight, stage?.foundation ?? scene.level.land).setOrigin(0);
  if (stage) {
    const key = getPavementKey(scene, stage);
    const frame = scene.textures.get(key).get(pavementFrame);
    scene.add.tileSprite(x, lowerStreet, width, floorHeight, key, pavementFrame).setOrigin(0)
      .setTileScale(stage.fullHeightPavement ? 1 : 48 / frame.width,
        (stage.fullHeightPavement ? floorHeight : 24) / frame.height).setAlpha(.75);
  }
  scene.add.rectangle(x, lowerStreet, width, 2, trim, .6).setOrigin(0);

  const edges = scene.add.graphics();
  edges.fillStyle(trim, .36).fillTriangle(x, top, x + 16, lowerStreet, x, lowerStreet);
  edges.fillStyle(trim, .24).fillTriangle(x + width, top, x + width - 16, lowerStreet, x + width, lowerStreet);
  edges.lineStyle(2, trim, .85)
    .lineBetween(x, top, x + 16, lowerStreet)
    .lineBetween(x + width, top, x + width - 16, lowerStreet);
}

export function createMovingPlatform(scene, x, y, width, height) {
  const stage = stages[scene.level.id];
  if (!stage?.drawMovingPlatform) return scene.add.rectangle(x, y, width, height, 0xdcb775).setOrigin(0);

  const key = `${stage.folder}-moving-platform`;
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, 130, 24);
    const context = texture.getContext();
    // Draw on a two-pixel grid to match the pixel-art scenery.
    context.scale(2, 2);
    stage.drawMovingPlatform((color, left, top, w, h) => {
      context.fillStyle = color;
      context.fillRect(left, top, w, h);
    });
    texture.refresh();
  }

  return scene.add.image(x, y, key).setOrigin(0).setDisplaySize(width, height);
}

function drawTheaterPlatform(paint) {
  paint('#211522', 0, 1, 65, 10);
  paint('#211522', 2, 0, 61, 12);
  paint('#d9a45c', 2, 0, 61, 1);
  paint('#795032', 0, 1, 65, 2);
  paint('#3c2029', 2, 3, 61, 7);
  paint('#5e2c38', 8, 4, 49, 5);
  paint('#ac7044', 2, 9, 61, 1);
  paint('#543346', 3, 10, 59, 1);

  for (let left = 4; left <= 60; left += 4) {
    paint('#f4c780', left, 2, 1, 1);
  }

  for (const left of [5, 56]) {
    paint('#a2663d', left, 4, 4, 2);
    paint('#c98f54', left + 1, 6, 2, 2);
  }

  paint('#a46b47', 11, 6, 15, 1);
  paint('#a46b47', 39, 6, 15, 1);
  paint('#bd8454', 30, 5, 5, 3);
  paint('#e6b878', 31, 4, 3, 5);
}

function drawGraveyardPlatform(paint) {
  paint('#1a2425', 1, 1, 63, 10);
  paint('#1a2425', 4, 0, 57, 12);
  paint('#939c88', 4, 0, 57, 1);
  paint('#6b776a', 2, 1, 61, 2);
  paint('#515e59', 2, 3, 61, 5);
  paint('#414d47', 3, 8, 59, 2);
  paint('#303b39', 6, 10, 53, 1);

  for (const left of [18, 42]) {
    paint('#303b39', left, 3, 1, 3);
    paint('#303b39', left - 2, 6, 3, 1);
    paint('#303b39', left - 2, 7, 1, 3);
    paint('#65736a', left + 1, 3, 1, 3);
    paint('#65736a', left - 1, 7, 1, 2);
  }

  for (const [left, top, width] of [[3, 1, 9], [24, 1, 8], [49, 1, 10], [7, 8, 5], [52, 8, 8]]) {
    paint('#68784d', left, top, width, 1);
    paint('#4b603f', left + 1, top + 1, width - 3, 1);
    paint('#879263', left + 2, top, 2, 1);
  }

  paint('#63716a', 6, 5, 7, 1);
  paint('#606d65', 28, 4, 8, 1);
  paint('#63716a', 51, 5, 6, 1);
}

function drawSubwayPlatform(paint) {
  paint('#171b28', 0, 1, 65, 10);
  paint('#171b28', 1, 0, 63, 12);
  paint('#b59473', 1, 0, 63, 1);
  paint('#687587', 0, 1, 65, 1);
  paint('#455163', 1, 2, 63, 1);
  paint('#364153', 2, 3, 61, 7);

  for (const left of [5, 19, 33, 47]) {
    paint('#506075', left, 4, 13, 1);
    paint('#44536a', left, 5, 1, 3);
    paint('#263143', left + 1, 5, 12, 3);
    paint('#1d2534', left, 8, 13, 1);
  }

  paint('#4d4a53', 2, 10, 61, 1);
  for (const left of [2, 61]) {
    paint('#866b58', left, 3, 2, 7);
    paint('#dab086', left, 4, 2, 1);
    paint('#bb906d', left, 8, 2, 1);
  }
}

function drawFactoryPlatform(paint) {
  paint('#21151c', 0, 0, 65, 12);
  paint('#9d6952', 1, 0, 63, 1);
  paint('#665158', 0, 1, 65, 2);
  paint('#48333a', 1, 3, 63, 8);
  paint('#2b2028', 13, 4, 39, 5);

  for (let row = 0; row < 5; row++) {
    for (const left of [15, 27, 39]) {
      paint('#785854', left + row, 4 + row, 2, 1);
      paint('#584249', left + 9 - row, 4 + row, 2, 1);
    }
  }

  for (const left of [2, 53]) {
    paint('#32252a', left, 4, 10, 6);
    for (let row = 0; row < 6; row++) {
      for (let column = 0; column < 10; column++) {
        if ((column + row) % 6 < 3) paint(row < 3 ? '#d89b46' : '#aa6631', left + column, 4 + row, 1, 1);
      }
    }
  }

  paint('#95604e', 1, 10, 63, 1);
  for (const left of [3, 12, 24, 36, 51, 61]) paint('#c49272', left, 2, 1, 1);
}

export function styleParallaxPlatform(scene, block) {
  const { x, y, width, height } = block;
  if (scene.level.id === 1 && y < 620) {
    block.setFillStyle(0x191d3e).setStrokeStyle(1, 0x626baa);
    scene.add.rectangle(x + 3, y + 5, width - 6, height - 9, 0x2c3a65).setOrigin(0);
    scene.add.rectangle(x + 3, y + 5, width - 6, 2, 0x526da1).setOrigin(0);
    scene.add.rectangle(x, y, width, 3, 0xa4edff).setOrigin(0);

    for (let offset = 14; offset < width - 10; offset += 28) {
      scene.add.rectangle(x + offset, y + height - 4, 10, 2, 0x7287f4).setOrigin(0);
    }

    const glow = scene.add.rectangle(x - 2, y - 3, width + 4, 9, 0x68dfff, .16).setOrigin(0);
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      scene.tweens.add({
        targets: glow, alpha: .4, duration: 850, ease: 'Sine.easeInOut', yoyo: true, repeat: -1,
      });
    }
    return;
  }

  const stage = stages[scene.level.id];
  const pavementKey = getPavementKey(scene, stage);
  const texture = scene.textures.get(pavementKey);

  block.setFillStyle(stage.foundation);
  const surface = scene.add.tileSprite(x, y, width, height, pavementKey, pavementFrame).setOrigin(0);
  if (stage.fullHeightPavement) {
    surface.setTileScale(1, height / texture.get(pavementFrame).height).setAlpha(.6);
  } else if (scene.campaign) {
    const frame = texture.get(pavementFrame);
    surface.setTileScale(48 / frame.width, 24 / frame.height);
  }
  scene.add.rectangle(x, y, width, 2, stage.trim, 0.85).setOrigin(0);
}
