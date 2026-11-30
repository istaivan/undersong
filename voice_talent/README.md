# voice_talent — recorded takes that replace Undersong's placeholder voices

Empty by design. Put a take here as `<line id>.wav` (any sample rate, mono or stereo; the ids are in
`docs/VOICE_LEDGER.md` and `live/assets/voice/voices.json`, e.g. `lenno-greet-0.wav`) and run

    python "D:/dps phaser projects/tools/gentle.py" run --preset encode --release -- python -I tools/gen_voice.py

The take replaces the eSpeak NG placeholder in its tongue's sprite, the ledger marks it `talent`, and voices.json gives
it `"talent": true`. It is digitized in its tongue's style (choir, stone, water ... hush) like the placeholder was, so a
human voice still sounds of its age; set `VOICE_TALENT_RAW=1` to ship takes clean (only levelled to -18 LUFS).

Speak the line's display text (romanised, as written in the ledger), not the English gloss. Gentle, all-ages lines only.
