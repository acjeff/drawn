// Drawn: more about each photograph than its moods, for choosing what comes next and for the reading (links v=4).
// By the photo's name; photos added later carry the same four numbers themselves (as meta: [...]).
//   zoom    0 a close-up (a beetle, an ice bubble) .. 1 a vast view (a desert, a galaxy)
//   night   0 broad daylight .. 1 night or deep dark
//   motion  0 perfectly still .. 1 rushing, bursting, flying
//   alive   0 nothing living .. .5 plants and fungi .. 1 an animal
window.PHOTO_META = {
  // sky
  'sunset': [.9, .3, .2, 0], 'milky way': [1, 1, .1, 0], 'aurora': [1, .95, .5, 0], 'lightning': [.9, .9, 1, 0], 'fog': [.7, .1, .2, .3],
  'rainbow': [.9, .1, .2, .2], 'clouds': [.9, .1, .4, 0], 'sunrise': [.9, .3, .2, 0], 'tornado': [.9, .4, 1, 0], 'nebula': [1, 1, .2, 0],
  'moonlight': [.8, .95, .1, 0], 'sunbeams': [.8, .2, .2, .4], 'eclipse': [.9, 1, .1, 0], 'jupiter': [1, .9, .3, 0], 'andromeda': [1, 1, .1, 0],
  'star trails': [1, 1, .6, 0],
  // land and water
  'ocean': [1, .1, .6, 0], 'dunes': [1, .1, .1, 0], 'mountains': [1, .1, 0, .2], 'glacier': [1, .1, .1, 0], 'meadow': [.8, 0, .2, .6],
  'volcano': [.9, .6, .7, 0], 'canyon': [1, .1, 0, 0], 'waterfall': [.7, .1, .9, .3], 'iceberg': [.8, .1, .1, 0], 'breaker': [.6, .1, 1, 0],
  'lava': [.4, .7, .6, 0], 'tulip field': [.8, 0, 0, .6], 'lavender rows': [.8, .1, 0, .6], 'rice terraces': [1, .1, 0, .5], 'forest path': [.6, .2, 0, .7],
  'pebbles': [.2, 0, 0, 0], 'salt mounds': [.8, .1, 0, 0], 'pink lake': [1, 0, 0, 0], 'amethyst': [.1, .3, 0, 0], 'snowflake': [0, .3, 0, 0],
  'prismatic spring': [1, 0, .1, .1], 'sulphur springs': [.6, .1, .3, 0], 'stone pillars': [.8, .2, 0, 0], 'salt mirror': [1, .2, 0, 0],
  'slot canyon': [.5, .3, 0, 0], 'sand ripples': [.4, .1, 0, 0], 'frost flower': [.1, .2, 0, 0], 'ice cave': [.5, .3, 0, 0],
  'autumn river': [.7, .1, .4, .6], 'poppies': [.6, 0, .1, .6], 'sunflowers': [.6, 0, 0, .6], 'bamboo': [.5, .2, 0, .6], 'tea garden': [.9, .1, 0, .6],
  'geyser rainbow': [.7, .1, .9, 0], 'ice bubbles': [.2, .3, 0, 0], 'granite dusk': [.9, .6, 0, 0],
  // living things
  'fox': [.4, .1, .2, 1], 'whale': [.6, .2, .6, 1], 'owl': [.3, .4, .1, 1], 'butterfly': [.1, 0, .3, 1], 'jellyfish': [.3, .9, .4, 1],
  'wolf': [.4, .2, .3, 1], 'hummingbird': [.2, .1, .9, 1], 'octopus': [.3, .5, .4, 1], 'elephant': [.6, .1, .3, 1], 'tiger': [.4, .1, .3, 1],
  'deer': [.5, .2, .2, 1], 'kingfisher': [.3, .1, .8, 1], 'turtle': [.4, .2, .4, 1], 'murmuration': [1, .4, .8, 1], 'flamingos': [.6, .1, .3, 1],
  'coral': [.3, .3, .1, .8], 'toadstool': [.1, .3, 0, .5], 'fern': [.1, .2, 0, .5], 'blossom': [.2, 0, .1, .5], 'lotus': [.2, .1, 0, .5],
  'peacock': [.3, .1, .2, 1], 'honeycomb': [.1, .2, 0, .6], 'nautilus': [.2, .4, 0, .6],
  'macaw': [.3, 0, .2, 1], 'mandarinfish': [.1, .6, .2, 1], 'blue frog': [.1, .3, 0, 1], 'chameleon': [.1, .2, 0, 1], 'anemone': [.2, .4, .3, .9],
  'spider web': [.1, .2, 0, .4], 'dandelion clock': [.1, .2, .2, .5], 'glowing beetle': [.1, .9, .1, 1], 'bracket fungus': [.1, .3, 0, .5], 'moss': [0, .2, 0, .5],
  // things people made
  'sailing ship': [.7, .2, .4, 0], 'lighthouse': [.8, .5, .2, 0], 'observatory': [.8, .6, 0, 0], 'lanterns': [.4, .9, .1, 0], 'teapot': [.1, .2, 0, 0],
  'bicycle': [.3, .1, 0, 0], 'typewriter': [.1, .2, 0, 0], 'paper umbrella': [.2, .1, 0, 0], 'spiral stairs': [.4, .3, 0, 0], 'splash': [0, .4, 1, 0],
  'fishing boat': [.7, .3, .2, 0], 'rose window': [.4, .6, 0, 0], 'spices': [.2, 0, 0, .2], 'colour powder': [.4, 0, .9, .3],
  'coloured glass hall': [.5, .3, 0, 0], 'tiled dome': [.4, .2, 0, 0], 'tiled ceiling': [.4, .2, 0, 0], 'vaulted nave': [.6, .4, 0, 0],
  'glass dome': [.5, .2, 0, 0], 'library atrium': [.6, .3, 0, 0], 'cave station': [.6, .5, 0, 0], 'subway hall': [.6, .5, .1, 0],
  'sky bridge': [.8, .3, 0, 0], 'pencils': [.1, 0, 0, 0], 'yarn': [.1, .1, 0, 0], 'paper cranes': [.2, .1, .1, 0], 'soap bubble': [.1, .3, .2, 0],
  'frosted bubble': [.1, .4, 0, 0], 'balloon flame': [.4, .6, .4, 0],
  // light
  'candlelight': [.2, .9, .1, 0], 'neon': [.4, .95, .1, 0], 'firelight': [.3, .9, .6, 0], 'fireworks': [.8, 1, .9, 0], 'neon signs': [.5, .95, .1, 0],
  'harbour night': [.9, .9, .1, 0], 'wheel at night': [.7, .95, .6, 0], 'fairground trails': [.6, 1, 1, 0], 'light figure': [.5, 1, .9, .2],
  'street bokeh': [.5, .9, .3, 0]
};
