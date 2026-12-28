# Recorded voices 真人錄音 · 電腦錄音

**Who is speaking now?** The women callers and the voice that explains things are a ready-made computer voice: “Sulafat” from Google’s Gemini, made in [Google AI Studio](https://aistudio.google.com/generate-speech) in December 2026. It is not a copy of a real person. The men, the “grandson”, the customs officer and the “police officer”, still use the phone’s own Cantonese voice.

呢把女聲係 Google Gemini 現成嘅電腦聲「Sulafat」，唔係抄任何真人把聲。

## How the files work

One folder for each call, one file for each line: `voices/parcel/2.mp3` is what the caller says in turn 2 of the parcel call. `2-doubted.mp3` is what she says if the person doubted her. WAV files work too.

`voices/guide/` is the voice that explains things, in the practice and on the page about social engineering. `voices/guide/lines.json` says which sentence is in which file. Numbers are written as she says them: 二零二六年, 一八二二二. If you change a sentence on the page, record it again, or the phone’s own voice reads it, and everything after it on that screen.

`times.json` in each folder says when each sentence starts, in seconds: `"2": [0, 1.53]` means that the second sentence of `2.mp3` starts at 1.53. The page uses it to light up the words that are being said. If you record a line again, change its numbers too, or delete them, and the page works out a good guess.

If a file is missing, the call uses the phone’s own Cantonese voice.

## Make a new sentence in her voice

1. In [Google AI Studio](https://aistudio.google.com/generate-speech), choose **Create new dialog**, the model **Gemini 3.8 Flash TTS** and the voice **Sulafat**.
2. Put this in the style box: “A native Hong Kong Cantonese speaker: a kind woman in her thirties, explaining things to an older person. Natural, warm, clear and patient. Everyday spoken Hong Kong Cantonese with correct tones, never Mandarin. Calm pace that older people can follow.”
3. Write one sentence on each line with ` <long pause>` after it, and the whole list two or three times. Run it and download the file.
4. Listen to every word. Keep the best version of each sentence as its own file, and add it to `lines.json`.

## Lend your voice

A real person still sounds best. Make the files on the [recording page](https://spual7.github.io/cantonese-scam-drill/record.html). Record only yourself, or someone who said yes. 淨係錄你自己把聲，或者應承咗嘅人。
