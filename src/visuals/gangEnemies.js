import animations from './gangAnimations.json';
import beatIt from './beatItEnemies.json';

const enemies = {
  punk: ['01_Pandillero', ['jab', 'streetKick'], .59, 43, 99],
  streetFighter: ['02_Peleador_Callejero', ['streetCombo', 'streetRush'], .65, 48, 104],
  chainBruiser: ['03_Maton_Con_Cadena', ['chainWhip', 'chainSwing'], .7, 53, 111],
  gangLeader: ['04_Lider_De_La_Pandilla', ['leaderCombo', 'leaderSpin', 'leaderRush'], .88, 65, 138],
};

const beatItEnemies = {
  factoryPunk: ['01_Pandillero', ['jab', 'streetKick'], .54, 43, 103, 234],
  factoryFighter: ['02_Peleador', ['streetCombo', 'streetRush'], .58, 48, 111, 234],
  factoryBruiser: ['03_Maton', ['punch', 'wolfJump'], .62, 53, 119, 244],
  factoryLeader: ['04_Lider_de_la_Pandilla', ['leaderCombo', 'leaderSpin', 'leaderRush'], .74, 62, 143, 234],
};

export const gangGeometry = Object.fromEntries(Object.entries({ ...enemies, ...beatItEnemies }).map(
  ([kind, [, , scale, bodyWidth, bodyHeight, y = 238]]) => [kind, { x: 127, y, scale, bodyWidth, bodyHeight }],
));

const clips = Object.fromEntries(Object.entries(enemies).map(([kind, [folder, attacks]]) => {
  const paths = Object.entries(animations[folder]).sort(([left], [right]) => left.localeCompare(right));
  const names = ['idle', 'walk', ...attacks, 'hurt', 'defeat'];
  return [kind, Object.fromEntries(paths.map(([, files], index) => [names[index], files]))];
}));

for (const [kind, [folder, attacks]] of Object.entries(beatItEnemies)) {
  const moves = Object.values(beatIt.enemigos[folder]);
  const names = ['idle', 'walk', ...attacks, 'hurt', 'defeat'];
  clips[kind] = Object.fromEntries(moves.map(({ archivos }, index) => [
    names[index], archivos.map(path => `${folder}/${path}`),
  ]));
}

export const gangFrameCount = (kind, clip) => clips[kind][clip].length;
export const gangFrame = (kind, clip, index = 0) =>
  `gang-${kind}-${clip}-${Math.min(index, gangFrameCount(kind, clip) - 1)}`;

export function preloadGangSprites(scene) {
  const root = `${import.meta.env.BASE_URL}assets/player/`;
  for (const [kind, moves] of Object.entries(clips)) {
    const directory = beatItEnemies[kind] ? 'Beat_It_Sprites_Limpios_Final' : 'Mundo_Pandilla_Sprites_Limpios';
    for (const [clip, paths] of Object.entries(moves)) {
      paths.forEach((path, index) => scene.load.image(gangFrame(kind, clip, index), `${root}${directory}/${path}`));
    }
  }
}
