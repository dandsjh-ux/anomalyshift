// What customers say and write, for the Year 3/4 version: characters, items with sentence clues, impossible
// "monster notes" and word meanings. Pure data (no DOM). Rules, nights and narration are in data.js.
//
// Note markup:  *words*  = a clue (lights up as a hint)     {word} = a tricky word the child can tap for its meaning

// voice = pitch for babble, tts = HeyGen voice for the greeting, hi = greetings ([text, spooky?])
export const CHARACTERS = [
  { id: 'puppy', name: 'Blue Puppy', voice: 1.15, h: 1.56, paw: '#5b8fd6', tts: 'bram', hi: [
    ['Hello there! What a spooky night. Could you help me, please?', 1],
    ['Good evening! I ran all the way here, and I only chased one car.'],
    ['Hi! My tail will not stop wagging. Here is my note!']] },
  { id: 'cat', name: 'Green Cat', voice: 1.35, h: 1.56, paw: '#7cbf74', tts: 'tabitha', hi: [
    ['Hello. Is it just me, or is somebody watching us?', 1],
    ['Evening. I was not scared of the dark. Not even a little bit.'],
    ['Do hurry, darling. I have a nap in ten minutes.']] },
  { id: 'fox', name: 'Orange Fox', voice: 1.05, h: 1.6, paw: '#e8823a', tts: 'lucian', hi: [
    ['Hello, friend. Did something just move back there?', 1],
    ['Lovely shop. Very quiet. A little bit too quiet.', 1],
    ['Good evening. I have written it all down for you.']] },
  { id: 'duck', name: 'Yellow Duck', voice: 1.5, h: 1.48, paw: '#f2c83a', tts: 'noelle', hi: [
    ['Good evening! Did you hear that funny noise?', 1],
    ['Quick, quick! I left my bath running!'],
    ['Hello! It is pouring with rain outside. I love it!']] },
  { id: 'bear', name: 'Pink Bear', voice: 0.85, h: 1.6, paw: '#e8a0b8', tts: 'weston', hi: [
    ['Hmm. Something smells strange in here tonight. Is that you?', 1],
    ['Hello. I should be asleep for the whole winter, really.'],
    ['Good evening. I walked here very, very slowly.']] },
  { id: 'frog', name: 'Yellow Frog', voice: 0.95, h: 1.5, paw: '#e6cf4a', tts: 'vincent', hi: [
    ['Hello! Is it always so dark in the corners?', 1],
    ['Evening! I hopped straight here from the pond.'],
    ['Good evening! Please do not mind the puddle.']] },
  { id: 'bat', name: 'Purple Bat', voice: 1.6, h: 1.5, paw: '#8e72c4', tts: 'sabrina', hi: [
    ['Did you know there is something behind the shelves? Oh, never mind.', 1],
    ['Good morning! Oh. I mean, good evening. I always forget.'],
    ['Hello! I love working at night too.']] },
  { id: 'sheep', name: 'White Sheep', voice: 1.25, h: 1.54, paw: '#efe8dc', tts: 'meredith', hi: [
    ['Excuse me. I think somebody followed me in.', 1],
    ['Good evening. I could not sleep. I kept counting myself.'],
    ['Hello, dear. It is rather chilly in here, is it not?']] },
];

// grp = family of similar things (harder nights fill the tray from the same family)
// n = [easier note, harder note]. A real note never uses the name of the item.
export const ITEMS = [
  // ---- looking ----
  { id: 'glasses', name: 'glasses', grp: 'look', icon: '1f453', n: [
    'I need something with *two clear {lenses}* that *sits on my nose* and helps me to read.',
    'The words in my book look {blurry}, so I would like something light that *rests on my ears and nose* and makes everything sharp again.'] },
  { id: 'telescope', name: 'telescope', grp: 'look', icon: '1f52d', n: [
    'I want a *long tube* that lets me look at the *moon and stars* from my garden.',
    'On clear nights I study *{distant} planets*, so I need an {instrument} that makes faraway things *in the sky* seem much closer.'] },
  { id: 'magnifier', name: 'magnifying glass', grp: 'look', icon: '1f50d', n: [
    'I would like a *round lens with a handle* that makes tiny things look bigger.',
    'I am a detective searching for fingerprints, so I need something that I can *hold in one hand* and that *{enlarges}* the clues.'] },
  { id: 'microscope', name: 'microscope', grp: 'look', icon: '1f52c', n: [
    'I need a machine that *stands on a desk* and shows me things that are *too small to see*.',
    'In my {laboratory} I {examine} *invisible germs* on *thin glass slides*, so please find me a powerful scientific machine.'] },
  { id: 'mirror', name: 'mirror', grp: 'look', icon: '1fa9e', n: [
    'I want something *flat and shiny* that *shows my own face* when I look into it.',
    'Before I leave the house I like to check my *{reflection}*, because I often have spinach stuck in my teeth.'] },
  { id: 'camera', name: 'camera', grp: 'look', icon: '1f4f7', n: [
    'I would like something that *takes photographs* so that I can remember my holiday.',
    'When I press the button it *{captures} a moment for ever*, so I will never forget my adventures.'] },
  // ---- wearing ----
  { id: 'umbrella', name: 'umbrella', grp: 'wear', icon: '2602', n: [
    'I need something that *opens up above my head* to keep me dry in the *rain*.',
    'It *folds away* neatly when the sky is clear, but it gives me *{shelter}* as soon as a *shower* begins.'] },
  { id: 'scarf', name: 'scarf', grp: 'wear', icon: '1f9e3', n: [
    'I want something *long and woolly* to *wrap around my neck* when it is cold.',
    'A {chilly} wind keeps blowing down my collar, so I need something soft that I can *wind round and round* and tie in a loose knot.'] },
  { id: 'gloves', name: 'gloves', grp: 'wear', icon: '1f9e4', n: [
    'I need a pair of warm things with *a space for every finger*.',
    'My *fingers* go {numb} whenever I build a snowman, so I am searching for a *matching pair* of something cosy.'] },
  { id: 'goggles', name: 'goggles', grp: 'wear', icon: '1f97d', n: [
    'I need something with a strap that *fits tightly over my eyes* when I swim *under water*.',
    'I cannot open my *eyes* in the *swimming pool* because the water stings, so I need something *{waterproof}* to protect them.'] },
  { id: 'boots', name: 'walking boots', grp: 'wear', icon: '1f97e', n: [
    'I want something strong and {sturdy} to *wear on my feet* when I climb *muddy hills*.',
    'Tomorrow I am {trekking} over rocky mountains, so I need something tough with *thick {soles}* that will not slip.'] },
  { id: 'backpack', name: 'backpack', grp: 'wear', icon: '1f392', n: [
    'I need a bag with *two straps* that I can *carry behind me* to school.',
    'I want to keep both *hands free* while I walk, but I still need somewhere to *put my books*, my lunch and my water bottle.'] },
  // ---- tools ----
  { id: 'hammer', name: 'hammer', grp: 'tool', icon: '1f528', n: [
    'I need a heavy tool for *banging nails* into wood.',
    'It has a *{solid} metal head* and a wooden handle, and you should keep your *thumb* out of the way when you *swing* it.'] },
  { id: 'saw', name: 'saw', grp: 'tool', icon: '1fa9a', n: [
    'I want a tool with *sharp metal teeth* that *cuts through wood*.',
    'I must divide this thick {plank} *in half*, so I need something that I can *push and pull* until the wood falls apart.'] },
  { id: 'screwdriver', name: 'screwdriver', grp: 'tool', icon: '1fa9b', n: [
    'I need a thin tool that I can *twist* to make *screws* tight.',
    'The handle on my door is *loose*, so I need a {slim} tool that *turns* tiny metal {fasteners} until they are tight.'] },
  { id: 'ladder', name: 'ladder', grp: 'tool', icon: '1fa9c', n: [
    'I want something with *lots of steps* so that I can *climb up* and reach the roof.',
    'My cat is stuck in a *tall tree*, so I need something that *leans* safely against the trunk while I *go up* to {rescue} her.'] },
  { id: 'scissors', name: 'scissors', grp: 'tool', icon: '2702', n: [
    'I need something with *two {blades}* that *snips paper* into shapes.',
    'It *opens and closes* like a hungry beak, and I use it to *{trim} ribbon* when I am wrapping presents.'] },
  { id: 'magnet', name: 'magnet', grp: 'tool', icon: '1f9f2', n: [
    'I want something that *pulls metal* towards it *without touching* it.',
    'I have dropped a hundred *steel pins* on the carpet, so I need something with an *invisible force* that will *{attract}* them all.'] },
  // ---- around the house ----
  { id: 'broom', name: 'broom', grp: 'home', icon: '1f9f9', n: [
    'I need something with a *long handle and {bristles}* to *sweep* the floor.',
    'There are *crumbs* all over the kitchen floor, and I would like to *gather them into a neat pile* without bending down.'] },
  { id: 'bucket', name: 'bucket', grp: 'home', icon: '1faa3', n: [
    'I want something deep with a handle that can *carry lots of water*.',
    'My roof is *{leaking}*, so I need a deep container to *catch the drips* before they make a puddle on the floor.'] },
  { id: 'sponge', name: 'sponge', grp: 'home', icon: '1f9fd', n: [
    'I need something *soft and squashy* that *soaks up water* when I wash the dishes.',
    'It is *full of tiny holes*, it *{absorbs}* spilled juice, and you can *squeeze* it dry afterwards.'] },
  { id: 'candle', name: 'candle', grp: 'home', icon: '1f56f', n: [
    'I want something made of *{wax}* that gives a *small flame* when it is lit.',
    'The electricity has gone off again, so I need something that *glows* softly, *melts* slowly and smells of {vanilla}.'] },
  { id: 'basket', name: 'basket', grp: 'home', icon: '1f9fa', n: [
    'I need something *{woven}* with a handle to carry our food to a *picnic*.',
    'I am collecting *apples* in the {orchard}, so I need something light that is *made from thin, bendy sticks*.'] },
  { id: 'teapot', name: 'teapot', grp: 'home', icon: '1fad6', n: [
    'I want something with a *{spout} and a lid* for *pouring hot drinks*.',
    'My grandmother is visiting, so I must *{brew}* something warm and *pour it into six tiny cups*.'] },
  // ---- finding out ----
  { id: 'compass', name: 'compass', grp: 'measure', icon: '1f9ed', n: [
    'I need something with a tiny needle that always *points north*.',
    'I am *lost in the forest*, so I need something small that will show me *which {direction}* to walk in.'] },
  { id: 'hourglass', name: 'hourglass', grp: 'measure', icon: '23f3', n: [
    'I want something with *sand inside* that *{trickles} down* to show the time.',
    'When I *turn it upside down*, tiny {grains} fall *through a narrow gap*, and when they stop I know that my egg is ready.'] },
  { id: 'stopwatch', name: 'stopwatch', grp: 'measure', icon: '23f1', n: [
    'I need something with a button that will *time exactly how fast* I can run.',
    'On sports day I must measure every *race* to the *{exact} second*, so I need something with a *button on the top*.'] },
  { id: 'calendar', name: 'calendar', grp: 'measure', icon: '1f4c5', n: [
    'I want something that shows me *all the days* of the month.',
    'I keep forgetting my friends\' *birthdays*, so I need something made of paper where I can *circle the important {dates}*.'] },
  { id: 'thermometer', name: 'thermometer', grp: 'measure', icon: '1f321', n: [
    'I need something that tells me *how hot or cold* it is.',
    'I am not sure whether to wear a coat today, so I need something that can *measure the {temperature}* outside.'] },
  { id: 'globe', name: 'globe', grp: 'measure', icon: '1f30d', n: [
    'I want a *round ball* with all the *countries and oceans* on it.',
    'I love {geography}, so I would like a *model of our planet* that *spins* when I push it.'] },
  // ---- music ----
  { id: 'guitar', name: 'guitar', grp: 'music', icon: '1f3b8', n: [
    'I want an instrument with six strings that I can *{strum} with my fingers*.',
    'I am going to sing beside a campfire, so I need a *wooden instrument* that *rests on my knee* while I *{strum}* along.'] },
  { id: 'violin', name: 'violin', grp: 'music', icon: '1f3bb', n: [
    'I need a small instrument that I *tuck under my chin* and play with a *{bow}*.',
    'I play in an {orchestra}, where I *slide a {bow}* gently *across four strings* to make a sweet, high sound.'] },
  { id: 'trumpet', name: 'trumpet', grp: 'music', icon: '1f3ba', n: [
    'I want a *shiny {brass}* instrument that I *blow into* to make a loud sound.',
    'It is loud enough to wake a whole castle when you *puff out your cheeks* and *press the three buttons* on the top.'] },
  { id: 'accordion', name: 'accordion', grp: 'music', icon: '1fa97', n: [
    'I need an instrument that I *squeeze in and out* while I *press the keys*.',
    'It has a *keyboard on one side* and *folds in the middle*, and it {wheezes} when I *stretch* it between my hands.'] },
  { id: 'maracas', name: 'maracas', grp: 'music', icon: '1fa87', n: [
    'I want a pair of things that *rattle when I shake them*.',
    'They are *filled with dried beans*, and they make a lively sound when I *shake* them to the {rhythm}.'] },
  { id: 'bell', name: 'bell', grp: 'music', icon: '1f514', n: [
    'I need something that goes *ding-dong* when I *swing* it.',
    'It is made of metal, it has a {clapper} *hanging inside*, and teachers *ring* it at the end of playtime.'] },
  // ---- playing ----
  { id: 'kite', name: 'kite', grp: 'play', icon: '1fa81', n: [
    'I want something that *flies in the wind* while I hold the *string*.',
    'On a *{breezy}* day I love to run across the beach while it *{soars} high above me* on a long string.'] },
  { id: 'yoyo', name: 'yo-yo', grp: 'play', icon: '1fa80', n: [
    'I need a small round toy that goes *up and down* on a *string*.',
    'It is small and round, it *hangs from one finger*, and it always *climbs back up* to my hand.'] },
  { id: 'jigsaw', name: 'jigsaw', grp: 'play', icon: '1f9e9', n: [
    'I want lots of *little pieces* that *fit together* to make a picture.',
    'It takes {patience}, because you must *join every oddly shaped bit* before the *whole picture* appears.'] },
  { id: 'skateboard', name: 'skateboard', grp: 'play', icon: '1f6f9', n: [
    'I need something flat with *four small wheels* that I can *stand on and ride*.',
    'I want to practise tricks on the {ramp}, so I need something to *balance on* while I *zoom* along.'] },
  { id: 'boomerang', name: 'boomerang', grp: 'play', icon: '1fa83', n: [
    'I want a *curved* toy that *comes back* when I throw it.',
    'It is shaped a bit like a *bent banana*, and if you *{hurl}* it properly you will *never need to {fetch} it*.'] },
  { id: 'dice', name: 'dice', grp: 'play', icon: '1f3b2', n: [
    'I need a small *{cube} with dots* on every side for my board game.',
    'We cannot decide who goes first, so I need something small to throw that will *land on a number from one to six*.'] },
  // ---- food ----
  { id: 'pineapple', name: 'pineapple', grp: 'food', icon: '1f34d', n: [
    'I want a *spiky fruit* with *green leaves on top* that is yellow inside.',
    'It grows in hot countries and *wears a crown of leaves*, but beneath its *rough, {prickly} skin* it is sweet and juicy.'] },
  { id: 'coconut', name: 'coconut', grp: 'food', icon: '1f965', n: [
    'I need something with a *hard, hairy shell* and *white milk* inside.',
    'It *falls from tall palm trees*, and you must *crack it open* to reach the white {flesh}.'] },
  { id: 'popcorn', name: 'popcorn', grp: 'food', icon: '1f37f', n: [
    'I want a light, crunchy snack that people *eat at the {cinema}*.',
    'It begins as hard little seeds, but when it is *heated* it *{bursts}* into something *light and fluffy*.'] },
  { id: 'garlic', name: 'garlic', grp: 'food', icon: '1f9c4', n: [
    'I need something *white and smelly* that is said to *frighten {vampires}* away.',
    'It is made of small *{cloves}* wrapped in *papery skin*, and it gives you *terrible breath* if you eat too much.'] },
  { id: 'chilli', name: 'chilli', grp: 'food', icon: '1f336', n: [
    'I want something thin and red that is so *spicy* that it makes my *mouth burn*.',
    'One tiny bite makes my eyes water and my *tongue feel like fire*, but I still {sprinkle} it on everything.'] },
  { id: 'lemon', name: 'lemon', grp: 'food', icon: '1f34b', n: [
    'I need a *yellow fruit* that is *so {sour}* that it makes me pull a funny face.',
    'I am making a {refreshing} summer drink, so I need a *{sour}* fruit that I can *cut in half and squeeze*.'] },
  // ---- small useful things ----
  { id: 'key', name: 'key', grp: 'small', icon: '1f511', n: [
    'I need something small and metal that *opens a locked door*.',
    'I am *locked out* of my own house, so I need something that fits into the {narrow} hole and *turns with a click*.'] },
  { id: 'padlock', name: 'padlock', grp: 'small', icon: '1f512', n: [
    'I want something strong that *snaps shut* to *keep my treasure chest safe*.',
    'Somebody keeps stealing my biscuits, so I need something *{secure}* to *fasten the cupboard* door.'] },
  { id: 'needle', name: 'needle and thread', grp: 'small', icon: '1faa1', n: [
    'I need something *thin and sharp* to *{sew} a button* back onto my shirt.',
    'There is a *rip* in my favourite trousers, so I must *{stitch} them together* before anybody notices.'] },
  { id: 'battery', name: 'battery', grp: 'small', icon: '1f50b', n: [
    'I need something that *gives {power}* to my toy robot.',
    'My torch has stopped working, so I need something small that *{stores} electricity* and *slots inside* it.'] },
  { id: 'envelope', name: 'envelope', grp: 'small', icon: '2709', n: [
    'I want something made of paper to *put my letter inside* before I *post* it.',
    'I have *written a secret message*, so I need something that I can *{seal}, stamp and send* to my cousin.'] },
  { id: 'feather', name: 'feather', grp: 'small', icon: '1fab6', n: [
    'I need something very light and soft that *fell from a bird*.',
    'Long ago people dipped one into {ink} to *write* with, but I just want it to *tickle* my brother.'] },
];

// Impossible notes. Only monsters write these: they contradict themselves, or ask for something no customer would want.
// *...* marks the part that makes no sense. bait = item that looks tempting.
export const MONSTER_NOTES = [
  { id: 'm1', bait: 'umbrella', n: 'Please give me an umbrella that keeps me completely dry by *letting all the rain in*.' },
  { id: 'm2', bait: 'bell', n: 'I need a silent bell that rings so loudly that *nobody can ever hear it*.' },
  { id: 'm3', bait: 'gloves', n: 'I would like some cosy gloves to keep all *seven of my elbows* warm this winter.' },
  { id: 'm4', bait: 'candle', n: 'I would like a candle that *burns under water* and makes the room much *darker*.' },
  { id: 'm5', bait: 'ladder', n: 'I need a tall ladder with *no steps* so that I can *climb down to the ceiling*.' },
  { id: 'm6', bait: 'feather', n: 'Please find me a *heavy* feather that *crashes through the floor* when I drop it.' },
  { id: 'm7', bait: 'globe', n: 'I would like a *flat, square* globe that shows *no countries* and no oceans.' },
  { id: 'm8', bait: 'scissors', n: 'I need some scissors with no blades for *sticking paper back together*.' },
  { id: 'm9', bait: 'garlic', n: 'I would like some sweet, sugary garlic to *cheer up my vampire family*.' },
  { id: 'm10', bait: 'mirror', n: 'I want a mirror that shows everybody except me, because *I have no face today*.' },
  { id: 'm11', bait: 'glasses', n: 'I need a pair of glasses for *the eyes on the back of my neck*.' },
  { id: 'm12', bait: 'bucket', n: 'I would like a bucket with *no bottom* to carry my hot soup home.' },
  { id: 'm13', bait: null, n: 'I would like something warm that *blinks, breathes and stands behind this counter*.' },
  { id: 'm14', bait: null, n: 'I need a comb for *my teeth* and a toothbrush for *my long, long claws*.' },
  { id: 'm15', bait: null, n: 'I am a *perfectly normal human*, so please give me a normal human thing for my *normal human hands*.' },
  { id: 'm16', bait: 'key', n: 'Please sell me the key to *your house*, because I would like to *visit while you are asleep*.' },
];

// meanings of the tricky words, in words a seven to nine year old knows
export const DEFS = {
  lenses: 'Lenses are curved pieces of glass that help you to see.',
  blurry: 'Blurry means not clear to look at.',
  distant: 'Distant means very far away.',
  instrument: 'An instrument is a special tool, or something that makes music.',
  enlarges: 'Enlarges means makes something look bigger.',
  laboratory: 'A laboratory is a room where scientists work.',
  examine: 'Examine means to look at something very carefully.',
  reflection: 'Your reflection is the picture of you in shiny glass or still water.',
  captures: 'Captures means catches and keeps.',
  shelter: 'Shelter is a safe place, away from bad weather.',
  chilly: 'Chilly means a little bit cold.',
  numb: 'Numb means that you cannot feel anything there.',
  waterproof: 'Waterproof means that water cannot get through it.',
  sturdy: 'Sturdy means strong, and not easy to break.',
  trekking: 'Trekking means going on a long, hard walk.',
  soles: 'Soles are the bottoms of your shoes.',
  solid: 'Solid means hard all the way through.',
  plank: 'A plank is a long, flat piece of wood.',
  slim: 'Slim means thin.',
  fasteners: 'Fasteners are things that hold other things together.',
  rescue: 'Rescue means to save somebody from danger.',
  blades: 'Blades are the sharp parts that cut.',
  trim: 'Trim means to cut a little bit off.',
  attract: 'Attract means to pull something closer.',
  bristles: 'Bristles are the short, stiff hairs on a brush.',
  leaking: 'Leaking means letting water through a hole or a crack.',
  absorbs: 'Absorbs means soaks up.',
  wax: 'Wax is a solid that goes soft and runny when it gets hot.',
  vanilla: 'Vanilla is a sweet flavour, often used in ice cream.',
  woven: 'Woven means made by crossing long, thin pieces over and under.',
  orchard: 'An orchard is a place where fruit trees grow.',
  spout: 'A spout is the part that a drink pours out of.',
  brew: 'Brew means to make a hot drink.',
  direction: 'A direction is the way that you go, like left, right, north or south.',
  trickles: 'Trickles means moves in a thin, slow line.',
  grains: 'Grains are tiny, hard pieces, like sand or salt.',
  exact: 'Exact means completely correct.',
  dates: 'Dates are days with a number and a month, like the third of May.',
  temperature: 'Temperature is how hot or cold something is.',
  geography: 'Geography is learning about the places in our world.',
  strum: 'Strum means to brush your fingers across the strings.',
  bow: 'This bow is a long stick with hairs, used to play music.',
  orchestra: 'An orchestra is a big group of people who play music together.',
  brass: 'Brass is a shiny, yellow metal.',
  wheezes: 'Wheezes means makes a breathy, whistling sound.',
  rhythm: 'Rhythm is the beat of the music.',
  clapper: 'A clapper is the part that swings and hits the sides to make a sound.',
  breezy: 'Breezy means a little bit windy.',
  soars: 'Soars means flies high in the air.',
  patience: 'Patience means waiting calmly, without getting cross.',
  ramp: 'A ramp is a slope that joins a low place to a high place.',
  hurl: 'Hurl means to throw something hard.',
  fetch: 'Fetch means to go and bring something back.',
  cube: 'A cube is a solid shape with six square sides.',
  prickly: 'Prickly means covered in sharp points.',
  flesh: 'The flesh is the soft part of a fruit that you eat.',
  cinema: 'A cinema is a place where you watch films on a big screen.',
  bursts: 'Bursts means breaks open suddenly.',
  vampires: 'Vampires are monsters in stories that drink blood.',
  cloves: 'Cloves are the small parts inside that you can pull apart.',
  sprinkle: 'Sprinkle means to drop tiny bits over something.',
  sour: 'Sour means having a sharp taste that is not sweet.',
  refreshing: 'Refreshing means cool, and making you feel better.',
  narrow: 'Narrow means not wide.',
  secure: 'Secure means safe and hard to open.',
  sew: 'Sew means to join cloth together with thread.',
  stitch: 'Stitch means to join cloth together with thread.',
  power: 'Power is the energy that makes machines work.',
  stores: 'Stores means keeps something to use later.',
  seal: 'Seal means to close something tightly.',
  ink: 'Ink is the coloured liquid inside a pen.',
};

// markup -> [{ t: text, key: is a clue, def: DEFS key or null }]
export function parseNote(src) {
  const out = []; let key = false, buf = '';
  const flush = () => { if (buf) out.push({ t: buf, key, def: null }); buf = ''; };
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '*') { flush(); key = !key; } else if (ch === '{') {
      flush();
      const j = src.indexOf('}', i), t = src.slice(i + 1, j);
      out.push({ t, key, def: t.toLowerCase() }); i = j;
    } else buf += ch;
  }
  flush();
  return out;
}
export const plainNote = (src) => parseNote(src).map(x => x.t).join('');
