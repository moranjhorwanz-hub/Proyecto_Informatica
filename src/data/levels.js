// Stable IDs preserve existing unlocks and records. Songs are thematic references;
// the game plays original instrumental music, not the original recordings.
const worlds = [
 {name:'Primavera', sky:0x183c46, land:0x275c4b, accent:0xf5aab6},
 {name:'Verano', sky:0x174666, land:0x397879, accent:0xf7cb80},
 {name:'Otoño', sky:0x302b46, land:0x665048, accent:0xe6a466},
 {name:'Navidad', sky:0x172e50, land:0x577789, accent:0xc1e7ff}
];
const stages = [
 ['Billie Jean','Billie Jean',0x050a24,0xffd78c,'billie-jean'],
 ['Smooth Criminal','Smooth Criminal',0x091322,0xffcc8b,'white'],
 ['Thriller','Thriller',0x24243e,0xf1a057,'thriller'],
 ['Bad','Bad',0x060e20,0xf17d68,'bad'],
 ['Beat It','Beat It',0x150b11,0xff9854],
];
export const levels=stages.map(([name,track,sky,accent,themeSkin],i)=>({
 ...worlds[Math.floor(i/3)], id:i+1, world:Math.floor(i/3)+1, stage:i%3+1,
 name,track,sky,accent,themeSkin,subtitle:worlds[Math.floor(i/3)].name,difficulty:i+1
}));
