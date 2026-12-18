# Anomaly Store: Night Shift (Years 3 and 4)

A harder, scarier version of [Anomaly Store](https://github.com/dandsjh-ux/anomalystore) for children who can already read. Each customer's note is a
full sentence that **describes** an object without naming it. The child works out what it is from the clues, checks the
camera, then serves the customer or presses the alarm. This folder is self-contained: it shares nothing with the Year 1 game.

## Reading

- **54 items in 9 families**, each with an easier note (about 14 words) and a harder one (about 21 words).
- **Similar pictures:** on later nights most wrong pictures come from the same family (telescope, microscope, magnifying glass).
- **Tricky words** have dots under them. Tapping one shows and says its meaning (71 words).
- **Hearing the note:** no limit on Nights 1 and 2, then only a few customers per night.
- **Impossible notes** (from Night 3): some monsters write notes that make no sense, such as a ladder with no steps for
  climbing down to the ceiling. The answer is the alarm.
- **Mistakes:** the first lights up the clues, the second reads the note aloud and, from Night 3, removes a wrong picture.
  From Night 3 a third sends the customer home.

## Scares

- **Slow disguises** (from Night 2): monsters look normal on the TV until they have been watched for a few seconds. The bar on
  the screen counts to 8, and a disguise always drops before it is full. On later nights it slips back on.
- **Peeping anomalies** lean out of the aisles, from behind a customer or over the counter, often while the customer is talking.
  Tap them for 2 coins. From Night 4, one that is missed steals 2 coins.
- **Stalkers** stand still in the aisle and are closer each time the player looks back from the TV.
- **The lunge:** sometimes the monster jumps at the camera.
- Blackouts, whispers, shadows and knocks between customers. **Settings > Small scares** softens the sounds and jump scares and
  turns off the lunge and the counter pop-up.

## Changing things

- `js/content.js`: notes, word meanings, greetings. `js/nights.js`: difficulty for each night, upgrades, narration.
- `node tools/check-data.mjs --audio` checks that notes never name their item, every tricky word has a meaning and every clip exists.
- `node tools/gen-audio.mjs` records missing clips (needs `OPENROUTER_API_KEY`). Add clip ids to re-record them.

## Testing

`python tools/serve.py 8803`, then use `?night=5`, `?speed=3`, `?debug` or `?mute`.

## Credits

Item pictures: [Twemoji](https://github.com/jdecked/twemoji), CC-BY 4.0. 3D: [three.js](https://threejs.org/) (MIT).
Fonts: Andika, Fredoka and Creepster.
