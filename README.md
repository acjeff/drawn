# Drawn

An eye-tracked art piece. You look at four pictures at a time for a few rounds; nothing is chosen. From how your
eyes moved, and what they kept returning to, it makes a field of moving light, and a synthesiser sound to match
that you can play on your computer keyboard. Each result has its own link, so it can be shared and reopened exactly.

While you look, the pictures answer faintly. A soft light gathers on the shape under your eyes (or the pointer):
it spreads over whatever is like the spot and stops at that shape's edges, so it fills the petal or the cloud or
the arch rather than a circle. It runs further the longer you stay, and the rest of that picture dims a shade.
The picture is also faintly liquid there. A slow ripple rings out from the spot, and moving drags the pixels
along a little, like a thumb through wet paint; they flow back once you stop.

Between rounds the light takes in what you just looked at: the very pixels the light gathered while you were
looking lift off the pictures, in their own colours and from where they were, and spiral into it. More come from
the pictures you stayed on longest. Then it settles a little more like what it will become.
On the last screen, played on the keys, the light moves with the sound itself.

Every run opens on the same four kinds of picture (one calm, one charged, one glowing, one geometric), so everyone's
first choice is the same question, though the photos standing for each kind change every time. The page has no
photos of its own: as it opens, it searches Wikimedia Commons once for each kind's words (fog, mist, reflection;
lightning, surf, storm; aurora, glow, sunset; symmetry, staircase, dome), and each kind takes one of the photos whose
title and categories say that kind most purely.

It reads how you look as well as what at: lingering on one picture of the four or roaming over all of them, and
coming back to ones you'd left. Lingering focuses the light into one motion and makes notes glide into each
other; roaming blends motions and turns each note into a small chord; coming back adds a returning ripple and a
pulse to the sound. The same habits steer which pictures come next: settled eyes are taken further into what they
chose, roaming eyes keep a wider spread and can follow two threads at once.

Each photo also carries how near or far it is, night or day, still or moving, and whether something living is in it.
Those steer the next pictures and nudge the result: close-ups make an enveloping light and a dry, near sound, vast
views a small far light in a big room, night a darker, longer sound, motion a quicker one, living things a softer
light and a breathing, wavering sound.

To keep runs from repeating, the browser remembers which photos it showed in the last few days (only in this browser,
in its local storage, and only which photos) and leans away from them, and each pick is drawn from a few of the best
matches rather than always the single best. Only small copies of the photos are fetched to choose from; the
full-size ones come only once chosen.

After that, every photo is found while you look. Partway through each set of four, the way your eyes are leaning
becomes a few words (fog, mist, reflection; or lightning, surf, eruption; or macro, dewdrops) and it asks Wikimedia
Commons for a random handful of photos with those words, from its Featured and Quality pictures (about half a
million, checked for quality and licence by people there). Every third search looks away from your leaning instead,
so the odd one out comes from somewhere new too. The photos that come back are measured and given moods from their
titles and categories and their pixels, so each run finds its own way through far more photos than a page could
carry. (What the pixels say was learned once from a few hundred photos tagged by hand, and the reading is still
measured against those, so results compare with older ones; both are kept as numbers, not photos.) Photos of
people, other people's art (paintings, statues, murals, posters), hurt or dead things, aircraft and weapons, and
things that aren't scenes (maps, diagrams, documents) are left out by their titles and categories; with nobody
checking each one first, an odd one can still slip through. Only the words are sent, as anyone searching Commons
would send them; nothing about your eyes. If Commons is slow or unreachable, plain drawn pictures (colours, shapes,
dots and lines) stand in for the photos.

Each sound is made one of three ways (classic waves, FM bells and keys, or tones built from their overtones such as
reeds, organs and choirs) and has its own scale for playing by touch. Links made before this (`v=1`, `v=2`) keep the
sound and light they always had.

No camera, or rather not? "Use the mouse instead" runs the same thing on the pointer: rest it on what you like.

The camera is used only in your browser to follow your eyes (with [WebGazer](https://webgazer.cs.brown.edu/));
nothing is recorded or sent anywhere. A result link holds everything needed to remake it, after the `#`. The photos
are named in the link by their Commons page numbers, the ones that counted most first, each with how much it counted;
opening the link asks Commons for their names and credits again. Links from before, when the page had its own photos,
still open with their credits.

"photos" on the last screen shows the photographs the result was made from: the ones the eyes stayed with, most
first, each with its part of all the looking (later rounds count for more, as they do in the reading, and a close-up
counts for the photo it was cut from), then the rest of what was shown, smaller. Each links to its page on Commons,
with its author and licence. A link brings these parts with it, so whoever opens it sees the same; links made before
show the photos without them.

## Playing the sound

On the last screen, the keys follow Logic Pro's Musical Typing: `A W S E D F T G Y H U J K O L P ; '` play notes
(A is C3), `Z` / `X` change octave, `C` / `V` velocity, `1` / `2` bend the pitch, `3`–`8` set modulation,
and `Tab` holds sustain.

On a phone or tablet, slide a thumb across the screen: left to right climbs the result's own scale over two
octaves, higher up the screen is louder, and two thumbs play two notes.

## Running it locally

The camera needs `localhost` or HTTPS. On Windows:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File docs\serve.ps1
```

then open http://localhost:8765/.

## Files

The site is the `docs/` folder (GitHub Pages publishes it as it is; there is no build step).

- `docs/index.html`: the page
- `docs/creature-page.js`: the eyes, the rounds, the reading, the last screen, the sound and the links
- `docs/aura-art.js`: the moving light (one WebGL shader)
- `docs/synth.js`: the synthesiser
- `docs/creature-art.js`: draws the plain shape and colour pictures (shown when Commons can't be reached)
- `docs/live-photos.js`: finds the photos on Wikimedia Commons during a run, from the way the eyes lean, and reads
  what their titles and categories say about them

## Photographs

The photographs are all from Wikimedia Commons, found and loaded from there during each run. Only photos under a
licence that asks for no more than credit are taken (CC BY, CC BY-SA, CC0 or public domain), and each one's author
and licence are shown with it under "photos" on the last screen.
