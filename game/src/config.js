export const FIELD = { width: 960, height: 540 };

export const COLORS = {
  bg: '#151021',
  wall: '#221a35',
  wood: '#4a3321',
  woodDark: '#332316',
  brass: '#d4af37',
  brassDark: '#997d22',
  teal: '#20404a',
  tealLight: '#2c5866',
  glass: '#7090a0',
  skyDusk: '#2b1b3d',
  skyDawn: '#ffb366',
  sea: '#101c2c',
  text: '#f0e6ff',
  mutedText: '#a392c2',
  highlight: '#ffeb99'
};

export const HOTSPOTS = [
  {
    id: 'lantern',
    x: 285,
    y: 230,
    w: 70,
    h: 130,
    name: 'brass lantern',
    lookText: 'An old brass lantern on the sturdy wooden table. It needs fuel and a wick.'
  },
  {
    id: 'trunk',
    x: 670,
    y: 280,
    w: 190,
    h: 160,
    name: 'dusty wooden trunk',
    lookText: 'A heavy wooden trunk reinforced with brass corners. It is securely locked.'
  },
  {
    id: 'window',
    x: 420,
    y: 70,
    w: 120,
    h: 120,
    name: 'round window',
    lookText: 'The grey sea fades into the darkening horizon. Dawn is hours away.'
  }
];

export const ITEMS = {
  key: {
    id: 'key',
    name: 'brass key',
    desc: 'A heavy brass key with worn teeth.'
  },
  oil: {
    id: 'oil',
    name: 'oil can',
    desc: 'A small metal can filled with refined lamp oil.'
  },
  wick: {
    id: 'wick',
    name: 'spare wick',
    desc: 'A clean cotton wick for the burner.'
  }
};
