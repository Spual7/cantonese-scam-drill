# Recorded voices 真人錄音 · 電腦錄音

**Who is speaking now?** Ready-made computer voices from Google’s Gemini, made in [Google AI Studio](https://aistudio.google.com/generate-speech) in December 2026. They are not copies of real people. 全部都係 Google Gemini 現成嘅電腦聲，唔係抄任何真人把聲。

| Who 邊個 | Voice 聲音 |
|---|---|
| The voice that explains things, and the women callers 旁白同埋女來電者 | Sulafat |
| The customs officer and the “police officer” 「海關」同「警察」 | Cruz |
| The “grandson” 「孫仔」 | the phone’s own Cantonese voice 電話自己把聲 |

## How the files work

One folder for each call, one file for each line: `voices/parcel/2.mp3` is what the caller says in turn 2 of the parcel call. `2-doubted.mp3` is what she says if the person doubted her. WAV files work too.

`voices/guide/` is the voice that explains things, in the practice and on the page about social engineering. `voices/guide/lines.json` says which sentence is in which file. Numbers are written as she says them: 二零二六年, 一八二二二. If you change a sentence on the page, record it again, or the phone’s own voice reads it, and everything after it on that screen.

`times.json` in each folder says when each sentence starts, in seconds: `"2": [0, 1.53]` means that the second sentence of `2.mp3` starts at 1.53. The page uses it to light up the words that are being said. If you record a line again, change its numbers too, or delete them, and the page works out a good guess.

If a file is missing, the call uses the phone’s own Cantonese voice.

## Make a new sentence in the same voice

1. In [Google AI Studio](https://aistudio.google.com/generate-speech), choose **Create new dialog**, the model **Gemini 3.8 Flash TTS** and the voice from the table above.
2. Put the style of that person in the style box:
   - **Sulafat:** “A native Hong Kong Cantonese speaker: a kind woman in her thirties, explaining things to an older person. Natural, warm, clear and patient. Everyday spoken Hong Kong Cantonese with correct tones, never Mandarin. Calm pace that older people can follow.”
   - **Cruz:** “A native Hong Kong man in his forties: a police officer talking on the phone. Calm, official and confident, like a real person on a call and not a newsreader. Everyday spoken Hong Kong Cantonese with correct tones, never Mandarin. Clear, at a normal speaking pace.”
3. Write one sentence on each line with ` <long pause>` after it, and the whole list two or three times. Run it and download the file.
4. Listen to every word. Keep the best version of each sentence as its own file. Sentences that explain something also go into `lines.json`.

## Lend your voice

A real person still sounds best. Make the files on the [recording page](https://spual7.github.io/cantonese-scam-drill/record.html). Record only yourself, or someone who said yes. 淨係錄你自己把聲，或者應承咗嘅人。
