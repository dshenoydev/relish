# Read-aloud voice (quick win, 2026-12-26)

Code: `src/guide/voice.js` (ranking, late-loading voices, saved choice), `src/guide/VoiceChooser.jsx` (panel), small hooks in `Guide.jsx`.

- Ranking: page-language match first (Indian English first for readers in India), then "natural / neural / online", "premium / enhanced / Siri / Google" voices, then network voices; "compact / eSpeak" last. Hindi pages get hi-IN voices.
- Late voices: the list is empty on first call on many phones; we listen for `voiceschanged` and also re-read every 0.5 s for up to 6 s.
- Chooser (the "Voice" button next to the speaker, only while read-aloud is on): voice menu, "Hear it", speed (Slower / Normal / Faster / Fastest). Saved in localStorage: `relish.guide.voiceName`, `relish.guide.voiceRate`. A saved voice that is gone falls back to the best one.
- Safe pages (`stop.safe`: crisis, eating-disorder help cards) are read 8% slower; no sounds are added.
- **The phone's own assistant voice (Gemini, Siri, Google Assistant) cannot be used by a website.** The Web Speech API only lists the system text-to-speech voices installed on the device (MDN, SpeechSynthesis.getVoices: "a list of SpeechSynthesisVoice objects representing all the available voices on the current device", https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices). To get Gemini-quality sound everywhere, the site must serve its own audio (step 2 in BRIEF.md). A reader can still improve their phone's voice in system settings (Android: Text-to-speech output; iOS: Accessibility > Spoken Content > Voices > Enhanced).
- Not tested on a real phone from here: ranking checked with a unit run on sample voice names; build passes.
