# Recorded voices 真人錄音 · 電腦錄音

**Who is speaking now?** Ready-made computer voices from Google’s Gemini, made in [Google AI Studio](https://aistudio.google.com/generate-speech) in December 2026 and January 2027. They are not copies of real people. 全部都係 Google Gemini 現成嘅電腦聲，唔係抄任何真人把聲。

Everyone has one voice of their own, so nobody in the calls sounds like the voice that explains things. 每個角色都有自己把聲。

| Who 邊個 | Voice 聲音 |
|---|---|
| The voice that explains things 旁白 | Sulafat |
| “Grandson” 「孫仔」 | Puck |
| “Grandson” again, in the toolbox lesson about AI voices: `ai-voice/1.mp3` is the start of `guess-who/1.mp3`, and `ai-voice/2.mp3` is `guess-who/4.mp3` | Puck |
| Customer service 客服 | Enya, 3% lower |
| Furniture shop 傢俬店 | Achird, 6% lower |
| “Bank” 「銀行職員」 | Charon |
| Airline 航空公司 | Callirrhoe, 7% higher |
| Courier company 速遞公司 | Kore, 8% lower |
| “Customs officer” and “police officer” 「海關」同「警察」 | Cruz |
| Survey caller 訪問員 | Leda, 4% higher |
| Clinic, the real call 診所（真電話） | Gacrux |

## How the files work

One folder for each call, one file for each line: `voices/parcel/2.mp3` is what the caller says in turn 2 of the parcel call. `2-doubted.mp3` is what the caller says if the person has doubts, and `2-answer.mp3` is the answer to a question just before someone else takes over the call. WAV files work too.

`voices/guide/` is the voice that explains things, in the practice and on the two teaching pages. `voices/guide/lines.json` says which sentence is in which file. Numbers are written as they are said: 二零二六年, 一八二二二. If you change a sentence on the page, record it again, or the phone’s own voice reads it, and everything after it on that screen.

`times.json` in each folder says when each sentence starts, in seconds: `"2": [0, 1.53]` means that the second sentence of `2.mp3` starts at 1.53. The page uses it to light up the words that are being said. If you record a line again, change its numbers too, or delete them, and the page works out a good guess.

If a file is missing, the call uses the phone’s own Cantonese voice.

## Make a new sentence in the same voice

1. In [Google AI Studio](https://aistudio.google.com/generate-speech), choose **Create new dialog**, the model **Gemini 3.8 Flash TTS** and the voice from the table above.
2. In the style box, say who is speaking, then add the same ending for everyone: “Everyday spoken Hong Kong Cantonese with correct tones, never Mandarin. Calm pace that older people can follow. Read the text word for word: do not add, leave out or change any word.”

   | Who | How the style starts |
   |---|---|
   | The voice that explains things | A native Hong Kong Cantonese speaker: a kind woman in her thirties, explaining things to an older person. Natural, warm, clear and patient. |
   | “Grandson” | A native Hong Kong man in his early twenties, phoning his grandmother. Casual and close. In the line about the police station he is worried and in a hurry. |
   | Customer service | A native Hong Kong woman in her thirties: a call-centre agent on the phone. Polite, quick to help and professional. |
   | Furniture shop | A native Hong Kong man in his thirties: customer service of a furniture shop on the phone. Very polite, friendly and sorry for the trouble. |
   | “Bank” | A native Hong Kong man in his fifties: staff of a bank’s refund department on the phone. Calm, polite and businesslike. |
   | Airline | A native Hong Kong woman in her thirties: airline customer service on the phone. Friendly, helpful and professional. |
   | Courier company | A native Hong Kong woman in her forties: staff of a courier company on the phone. Matter-of-fact and helpful. |
   | “Customs officer”, “police officer” | A native Hong Kong man in his forties: a police officer on the phone. Calm, official and confident. |
   | Survey caller | A native Hong Kong woman in her twenties: she phones older people for a survey. Bright, cheerful and caring. |
   | Clinic | A native Hong Kong woman in her fifties: a clinic nurse phoning an older patient. Kind, relaxed and patient. |

3. Write one sentence on each line with ` <long pause>` after it, and the whole list two or three times. Run it and download the file. Keep it under three minutes, because a voice can slowly change in a long recording.
4. Listen to every word. These voices sometimes swap a word (入面 becomes 裏面) or say one wrongly (差館 becomes 茶館; writing 猜館 fixes it). Keep the best version of each sentence as its own file. Sentences that explain something also go into `lines.json`.
5. For the five voices that were moved a little up or down, do the same. For 3% lower: `ffmpeg -i in.wav -af asetrate=24000*0.97,aresample=24000 out.wav`

## Lend your voice

A real person still sounds best. Make the files on the [recording page](https://spual7.github.io/cantonese-scam-drill/record.html). Record only yourself, or someone who said yes. 淨係錄你自己把聲，或者應承咗嘅人。
