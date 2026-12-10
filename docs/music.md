# Site music

Quiet background music, one theme per page, and a theme of its own for every arcade game. **Off by default.** Asked for
by Amit on 2026-11-03 ("music on the site, like from Suno; each arcade game gets its own little theme song"), plus a
**welcome** theme for anyone arriving at Relish: hopeful, catchy and reassuring, never tense. The listener may be someone
vulnerable thinking about changing how they eat; the music should say "this is going to be a good change for me".

Since 2026-11-04 every theme streams a **Suno track** (Pro plan, made on Amit's account; list below). Each theme
keeps its **original synth version** (`src/ui/musicSynth.js`, pure Web Audio, no samples, no copied tunes) as the
fallback for data saver, offline, or a file that fails to load.

## How it works
| Piece | File | Job |
|---|---|---|
| Manifest | `src/content/music.json` | `themes` (id, title, mood, `synth` and/or `file`, credit, licence, source, optional `byWorld`) and `routes` (first match wins; `X/*` matches X and everything under it; `*` matches anything). |
| Player | `src/ui/music.js` | On/off per viewer (`localStorage` `relish-music`, wrapped in try/catch). One track at a time, 1.2 s cross-fade on route change and on world change. Low master volume (`volume` in the manifest, 0.35) through a compressor. |
| Switch | `src/ui/MusicSwitch.jsx` | A row at the foot of the TopBar's **More** menu (wide) and **Menu** (phone); on arcade pages also a key next to the sound-effects toggle. No new always-visible control (6-entity rule, `docs/ui-mobile.md`). |
| Router hook | `src/App.jsx` (`MusicRoute`) | Tells the player the path on every route change. The arcade needs nothing else: `/play/<game-id>` picks the game's theme. |
| Synth | `src/ui/musicSynth.js` | Step sequencer (melody, bass, pad, arpeggio, light percussion). Its own lazy chunk, loaded only when music is on and a page needs a synth theme. |
| Checks | `scripts/music/check-music.mjs` | Routes → themes, credit/licence/source, synth themes compile, files exist and are ≤ ~3 MB, every game has its own theme. `--files` prints every track id and the file name it expects. |
| Drop-in | `scripts/music/add-track.mjs` | Copies a Suno mp3 into `public/music/` and writes its manifest entry (see below). |

Rules the player keeps:
- **Never autoplays.** Turning music on is a click. A viewer who left it on last visit hears nothing until their first
  tap or key press on the page. (Some keys, e.g. Shift, don't count as a gesture to the browser; the next one does.)
- **Pauses when the tab is hidden** (the audio context suspends; a streaming file pauses) and picks up when it is back.
- **Data saver** (`navigator.connection.saveData`): no music file is fetched; the synth version plays instead.
- Files stream lazily (`preload="none"`, loop). If one fails to load, the synth version takes over.
- Music and sound effects are separate switches. Sound effects stay as before (`src/play/kit/sfx.js`, off by default).

### Two worlds (`byWorld`)
A theme can carry one version per world: `"byWorld": { "real": {...}, "cozy": {...} }`. Each variant has its own
`synth`, `file`, `title`, `mood`, credit, licence and source, merged over the theme. The player reads `<html
data-world>` (set by the world toggle) and cross-fades when it changes. `real` is required and is the fallback.
Only `welcome` uses this today; any theme can.

## Where each theme plays
| Route | Theme id | Mood |
|---|---|---|
| `/`, `/story`, and every page without its own theme (`*`: account, privacy, v1 pages…) | `welcome` (real / cozy) | hopeful, reassuring |
| `/articles/*`, `/glossary`, `/for/*`, `/nutrients/*`, `/foods/*`, `/plate`, `/body`, `/you`, `/diya` | `library` | very quiet broken chords |
| `/atlas` | `atlas` | wide and slow |
| `/plate/build` | `plate-build` | calm, swung sevenths |
| `/play`, `/play/prize` | `arcade` | bright welcome |
| `/play/<game-id>` (15 games) | `<game-id>` | per game, below |

## Add a Suno track
Suno has no official public API, so tracks are made by hand on suno.com.

1. **Use a paid plan.** Only songs made while subscribed to **Pro or Premier** may be used on Relish (it is a
   commercial site). Songs from the free Basic plan are non-commercial only, and subscribing later does not make them
   commercial. See "Suno's terms" below.
2. In Suno: Create → turn **Instrumental** on → paste the theme's prompt (below) into the style box → generate. Pick
   the take that fits the mood and loops well.
3. Download the **mp3** (Suno's own download button; the terms tie commercial use to "a permitted download").
4. Keep it **≤ ~3 MB**: about 3 minutes at 128 kbps. If it is longer, trim to a clean loop of 60–120 s first.
5. Run, from the repo root:
   ```
   node scripts/music/add-track.mjs --theme <id> [--world real|cozy] --mp3 "<downloaded file>" --plan pro|premier --song https://suno.com/song/<id> --made-by "<account holder>"
   node scripts/music/check-music.mjs
   ```
   The script copies the file to `public/music/<track>.mp3` and writes `file`, `credit`, `licence`, `source`, `madeBy`
   and `made` into the manifest. It refuses Basic-plan songs, files over ~3 MB and non-mp3 files. The synth theme
   stays as the fallback. Undo with `--remove`.
6. `npx vite build`, listen on a preview, then commit the mp3 and `music.json` together.

### Exact file names
`node scripts/music/check-music.mjs --files` prints this list from the manifest; it is the source of truth.
```
welcome-real      public/music/welcome-real.mp3      (--theme welcome --world real)
welcome-cozy      public/music/welcome-cozy.mp3      (--theme welcome --world cozy)
library           public/music/library.mp3
atlas             public/music/atlas.mp3
plate-build       public/music/plate-build.mp3
arcade            public/music/arcade.mp3
thali-match       public/music/thali-match.mp3
twin-plates       public/music/twin-plates.mp3
kitchen-rush      public/music/kitchen-rush.mp3
gut-run           public/music/gut-run.mp3
sleep-defense     public/music/sleep-defense.mp3
garden-plot       public/music/garden-plot.mp3
more-or-less      public/music/more-or-less.mp3
complete-the-set  public/music/complete-the-set.mp3
knead-the-dough   public/music/knead-the-dough.mp3
pantry-tetris     public/music/pantry-tetris.mp3
spice-spell       public/music/spice-spell.mp3
myth-busters      public/music/myth-busters.mp3
thali-deck        public/music/thali-deck.mp3
kitchen-garden    public/music/kitchen-garden.mp3
from-scratch      public/music/from-scratch.mp3
```

### Ownership
Suno assigns a paid-plan song to **the subscriber whose account made it**, so `--made-by` records who holds it. The
2026-11-04 batch was made on Amit's Pro account. Amit is a co-owner of Relish and approved using these tracks on the
site (2026-11-04), so no assignment is needed for them. A track made on anyone else's account still needs the
account holder's written OK.

### The 2026-11-04 batch
Each theme had two Suno takes; the one closest to the 1–2 minute target was picked by length only, without listening.
Swap any that don't fit (the other take is in the Suno library; `add-track.mjs` overwrites). Tracks over ~3 MB were
re-encoded to 128 kbps stereo with ffmpeg (`ffmpeg-static` from npm, installed in `C:\Temp\tools\ffmpeg-npm`; there
is no winget on this machine): atlas, gut-run, sleep-defense, spice-spell, plate-build, knead-the-dough, library,
garden-plot. Suno's "Pantry Packer" is the `pantry-tetris` theme. Song URLs are in each theme's `source` in `music.json`.

Downloading many songs from Suno in Chrome: Suno builds the mp3 in the page and hands it to Chrome as a file, and Chrome
blocks the second and later downloads in a tab ("multiple downloads"). Use a fresh tab per song, and wait for the file
before leaving the page. On this machine Chrome saves downloads as `<uuid>.tmp` in Downloads; an mp3 starts with `ID3`.

## Suno's terms (read 2026-11-03)
- Terms of Service, https://suno.com/terms (last updated 10 August 2026, effective 3 September 2026):
  - Free (Basic): "you covenant and agree that you will only use such Outputs for your lawful, personal and
    non-commercial purposes."
  - Pro / Premier: "Suno hereby assigns to you all of its right, title and interest in and to any Output owned by Suno",
    provided "such Output will remain subject to these Terms of Service"; commercial use "solely to the extent it adheres
    to Suno's Conditions of Access and Use", "provided you have obtained a permitted download of that Output."
  - "Nothing in this paragraph permits commercial use of any Remix."
- Help center, "Does Suno own the music I make?", https://help.suno.com/en/articles/2416769 (no date shown):
  - "If you are using the free version of Suno (our Basic tier), we retain ownership of the songs you generate" and
    "you are allowed to use those songs for non-commercial purposes".
  - "If you were subscribed with a Pro or Premier plan when the song was created, you are considered the owner of the
    song." "You also retain the rights to commercial use for the song, even if you end your subscription."
- Help center, "Do I have the copyrights to songs I made?", https://help.suno.com/en/articles/2746945: "Music made 100%
  with AI would not qualify for copyright protection because a human did not write the lyrics or the music." (So Relish
  can use a paid-plan track, but may not be able to stop others copying it.)
- In short: make songs on Pro or Premier, never remix someone else's song, download with Suno's own button. Read the
  terms again before each batch, because they change.
- Not yet read: Suno's "Conditions of Access and Use" (the terms point to it for commercial use). UNRESOLVED until someone
  reads it.

## Suno prompts (paste into the style box with Instrumental on)
No artist or song names, by design. Each asks for a loopable instrumental with no vocals; trim to ≤ ~3 MB.

| Theme | Prompt |
|---|---|
| `welcome` real | Warm, polished, hopeful instrumental. Gentle felt piano melody that rises and settles home, soft string pad, light brushed pulse, round low bass. Major key, 85–90 BPM. Reassuring and calm, like a kind first step; never tense, sad or dramatic. Clean modern production, no vocals, loopable, 1–2 minutes. |
| `welcome` cozy | Cute, playful, hopeful instrumental. Glockenspiel lead with a bouncy ukulele strum, plucked bass, hand claps and shaker, a little skip in the rhythm. Major key, about 100 BPM. Sunny and encouraging, like a friend cheering you on; never silly or loud. No vocals, loopable, 1–2 minutes. |
| `library` | Very quiet instrumental for reading. Soft piano playing slow broken chords, warm pad underneath, no drums. Major key, 70 BPM. Calm, focused, unobtrusive. No vocals, loopable, 2 minutes. |
| `atlas` | Wide, slow, curious instrumental, like a map unrolling. Soft synth pad, gentle high bell arpeggio, deep sustained bass, a faint kick every bar. Major key, 80 BPM. Open and wondering. No vocals, loopable, 2 minutes. |
| `plate-build` | Calm lo-fi kitchen instrumental. Electric piano with seventh chords, lazy swung beat, soft bass, a little vinyl warmth. 80–84 BPM. Relaxed, unhurried, like cooking on a Sunday. No vocals, loopable, 2 minutes. |
| `arcade` | Bright, bouncy chiptune-flavoured welcome for a small arcade of food games. Friendly lead, simple bass, light drums. Major key, 110 BPM. Cheerful, inviting, not frantic. No vocals, loopable, 1 minute. |
| `thali-match` | Sparkly match-three puzzle music. Bell and marimba melody on a pentatonic scale, twinkling arpeggios, plucked bass, shaker. Major key, 120 BPM. Bright and satisfying. No vocals, loopable, 1 minute. |
| `twin-plates` | Music-box waltz for a memory card game. Delicate celesta melody in 3/4, soft pad, a lydian (dreamy, slightly lifted) colour. 95 BPM. Gentle and curious. No vocals, loopable, 1 minute. |
| `kitchen-rush` | Busy, upbeat kitchen-line music for a fast cooking game. Punchy retro synth lead, driving bass, quick hi-hats, mixolydian flavour. 135–140 BPM. Energetic but friendly, never stressful. No vocals, loopable, 1 minute. |
| `gut-run` | Slow, curious exploration music for a journey through the body. Breathy flute-like lead, deep soft pads, sparse low drum, dorian mode. 84 BPM. Mysterious, warm, a little cavernous, never scary. No vocals, loopable, 1–2 minutes. |
| `sleep-defense` | Soft night-time lullaby for an evening strategy game. Flute-like lead in a minor key, warm pad, gentle sub bass, no drums. 70 BPM in 3/4. Calm and protective, never sad. No vocals, loopable, 1–2 minutes. |
| `garden-plot` | Pastoral instrumental for a garden-building game. Lilting 6/8 rhythm, soft woodwind-like lead, acoustic-feeling bass, light shaker. Major key. Sunny and green. No vocals, loopable, 1 minute. |
| `more-or-less` | Perky quiz-show bounce for a quick food quiz. Staccato synth lead, plucky bass, crisp snare. Major key, 124 BPM. Playful and light, never tense countdown music. No vocals, loopable, 1 minute. |
| `complete-the-set` | Thoughtful puzzle music. Soft electric piano in a minor key with a turning arpeggio, sub bass, sparse drums. 100 BPM. Focused and gently curious. No vocals, loopable, 1 minute. |
| `knead-the-dough` | Warm, steady instrumental with NO drums or strong beat (the game has its own rhythm). Mellow keys melody, soft pad, slow bass. Major key, 90 BPM. Cosy, homely, like flour on your hands. No vocals, loopable, 1 minute. |
| `pantry-tetris` | Driving minor-key packing-puzzle music. Retro square-wave lead, bouncing octave bass, tight drums. 128 BPM. Determined but light-hearted. No vocals, loopable, 1 minute. |
| `spice-spell` | Instrumental for a spice word game, with a South Asian colour: tanpura-style drone, reed-like lead on a bhairav-flavoured scale, light tabla-style hand drum. 92 BPM. Warm and aromatic. No vocals, loopable, 1 minute. |
| `myth-busters` | Swung, low-lit detective walk for a myth-busting game. Muted reed lead, walking bass, brushed snare, harmonic minor. 88 BPM. Curious and sly, never sinister. No vocals, loopable, 1 minute. |
| `thali-deck` | Warm mid-tempo card-game music. Keys melody in dorian, round bass, gentle groove with hi-hats. 104 BPM. Friendly and thoughtful. No vocals, loopable, 1 minute. |
| `kitchen-garden` | Folk tune in 3/4 for a seasons garden game. Flute-like lead, oom-pah bass, light shaker. Major key, 108 BPM. Cheerful, turning-of-the-year feeling. No vocals, loopable, 1 minute. |
| `from-scratch` | Curious discovery music for a cooking and growing sim. Soft keys melody in lydian (bright, wondering), bubbling bell arpeggio, sub bass, light percussion. 100 BPM. Inventive and warm, "what happens if…". No vocals, loopable, 1–2 minutes. |

## Add or change a synth theme
Edit `THEMES` in `src/ui/musicSynth.js` (notation at the top of the file: one token per eighth note; scale degrees,
`.` holds, `-` rests), add the theme to `music.json`, run `node scripts/music/check-music.mjs`. Keep it gentle: no
harsh leads, peaks well under the compressor, and the same loudness as its neighbours.
