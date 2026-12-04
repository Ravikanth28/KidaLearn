export const GAME_PATHS = [
  '/game/numbers-order',
  '/game/missing-numbers',
  '/game/alphabet-order',
  '/game/missing-letters',
  '/game/counting',
  '/game/picture-match',
  '/game/quantity-match',
  '/game/more-or-less',
  '/game/make-number',
  '/game/add-take-away',
  '/game/number-patterns',
  '/game/number-bingo',
  '/game/india-map',
];

export const GAME_CARDS = [
  { path: GAME_PATHS[0],  title: 'Number Line-Up',          desc: 'Put the numbers in the right order!',           kind: 'numbers',        icon: 'ball',        color: 'peach' },
  { path: GAME_PATHS[1],  title: 'Number Detective',         desc: 'Find the missing number!',                     kind: 'missing-number', icon: 'apple',       color: 'yellow' },
  { path: GAME_PATHS[2],  title: 'Letter Line-Up',           desc: 'Help letters find their places!',              kind: 'letters',        icon: 'butterfly',   color: 'lavender' },
  { path: GAME_PATHS[3],  title: 'Letter Detective',         desc: 'Which letter comes next?',                     kind: 'missing-letter', icon: 'cat',         color: 'pink' },
  { path: GAME_PATHS[4],  title: 'Count the Cuties',         desc: 'Count all the friendly faces!',                kind: 'count',          icon: 'strawberry',  color: 'mint' },
  { path: GAME_PATHS[5],  title: 'Letter Picture Match',     desc: 'Match each letter to a picture!',              kind: 'match',          icon: 'elephant',    color: 'blue' },
  { path: GAME_PATHS[6],  title: 'Number & Quantity Match',  desc: 'Match a number to the matching group!',        kind: 'quantity-match', icon: 'apple',       color: 'yellow',   tag: 'LOOK & MATCH' },
  { path: GAME_PATHS[7],  title: 'More or Less?',            desc: 'Compare two groups of friendly things!',       kind: 'compare',        icon: 'turtle',      color: 'mint',     tag: 'COMPARE' },
  { path: GAME_PATHS[8],  title: 'Make the Number',          desc: 'Find two groups that make the target!',        kind: 'make-number',    icon: 'ball',        color: 'peach',    tag: 'NUMBER BUILDER' },
  { path: GAME_PATHS[9],  title: 'Add & Take Away',          desc: 'Add or subtract with picture clues!',          kind: 'arithmetic',     icon: 'strawberry',  color: 'pink',     tag: 'MATH MAGIC' },
  { path: GAME_PATHS[10], title: 'Number Patterns',          desc: 'Spot the pattern and fill the gap!',           kind: 'patterns',       icon: 'butterfly',   color: 'lavender', tag: 'PATTERN PARTY' },
  { path: GAME_PATHS[11], title: 'Number Bingo',             desc: 'Find the called number on your board!',        kind: 'bingo',          icon: 'star',        color: 'blue',     tag: 'BINGO!' },
  { path: GAME_PATHS[12], title: 'India Map Puzzle',         desc: 'Place 28 states & 8 UTs and unlock their capitals!', kind: 'india-map', icon: 'star',       color: 'peach',    tag: 'EXPLORE BHARAT' },
];

export const BADGES = [
  { id: 'number-explorer',  title: 'Number Explorer',           desc: 'Play a number game',         icon: 'ball',       test: p => p.games.numbers > 0 },
  { id: 'alphabet-star',    title: 'Alphabet Star',             desc: 'Play a letter game',         icon: 'butterfly',  test: p => p.games.letters > 0 },
  { id: 'counting-champ',   title: 'Counting Champion',         desc: 'Finish a counting round',    icon: 'strawberry', test: p => p.games.count > 0 },
  { id: 'picture-matcher',  title: 'Picture Matcher',           desc: 'Match a letter and picture', icon: 'cat',        test: p => p.games.match > 0 },
  { id: 'little-champion',  title: 'Little Learning Champion',  desc: 'Earn 20 stars',              icon: 'tiger',      test: p => p.stars >= 20 },
];

export const GREETINGS = ['Amazing!', 'Super star!', 'You did it!', 'Great job!'];

export const letters = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));

export const numberName = n =>
  ({ 1:'one',2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine',10:'ten',
     11:'eleven',12:'twelve',13:'thirteen',14:'fourteen',15:'fifteen',16:'sixteen',
     17:'seventeen',18:'eighteen',19:'nineteen',20:'twenty' })[n] || String(n);

export const pluralize = word =>
  word === 'fish' ? word : word.endsWith('y') ? `${word.slice(0,-1)}ies` : `${word}s`;

export const shuffle = items => [...items].sort(() => Math.random() - 0.5);
