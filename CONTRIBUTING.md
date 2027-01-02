# Contributing · 一齊幫手

唔識寫程式都幫到手。You don't have to code.

| If you are | You can |
| --- | --- |
| a Cantonese speaker 識廣東話 | fix wording that sounds unnatural, tell us about a scam call you received, or lend your voice |
| a social worker, teacher or carer | try it with a group and tell us what confused people |
| a researcher | use the data, improve the labels or plan a study ([guide](docs/RESEARCH.md)) |
| a developer or designer | add a call, improve the screens or pick an idea from the [README](README.md#ideas-for-next-steps) |

## Share a scam call you received 分享你收過嘅騙徒電話

Open a [new issue](https://github.com/Spual7/cantonese-scam-drill/issues/new/choose) and choose **Suggest a call**. Take out every real name, phone number and account number first. 請先刪走所有真名、電話同戶口號碼。

## Lend your voice 借把聲

A computer voice sounds the same everywhere. A real person sounds like a real call.

1. Open the [recording page](https://spual7.github.io/cantonese-scam-drill/record.html) on a phone or computer, in a quiet room.
2. Record the lines of one call. Nothing leaves your device while you record.
3. Download `voices.zip` and attach it to a [new issue](https://github.com/Spual7/cantonese-scam-drill/issues/new), or add the files to `voices/` in a pull request.

Record only yourself, or someone who said yes. Anyone can hear and download the recordings afterwards. 淨係錄你自己把聲，或者應承咗嘅人。

## Add a call yourself

1. Copy `calls/survey.json` to a new file, such as `calls/job-offer.json`. Put the same name in `id`.
2. Write the call. Three to five turns is a good length.
3. Run `npm run check`. If something is wrong, it says what and where, for example:

   ```
   calls/job-offer.json  turn 2: the caller asks for money, so the call must end here
   ```
4. Run `npm run build` and open `dist/index.html` to try it.
5. Open a pull request.

Each turn has these parts:

| Field | What to write |
| --- | --- |
| `step` | What the caller is after: `trust`, `details` or `money` |
| `tactic` | How they do it. The list is in [docs/RESEARCH.md](docs/RESEARCH.md#labels) |
| `caller` | What the caller says. Put `\|` where a long Cantonese line may break |
| `callerIfDoubted` | What they say instead if the last reply was a doubt |
| `answer` | Only when the next turn has a new `costume` and the second reply here is a question. The caller answers it first, and then hands over |
| `gets` | What the caller gets if the person goes along, such as “which bank you use”. Add `how` if it is not obvious what gave it away |
| `loss` | `knows` for a fact, `trust` if the person believed the caller, or `gone` for money, time or control |
| `replies` | Two choices. The first `goes-along`. The second `doubts` (stays on the line) or `leaves` |
| `lesson` | The caller's exact words (`quote`), the warning `sign`, `why` it works, and what to `do` |

For the whole call, write `afterwards`: what was not true, such as “Your family is fine.” It shows as soon as the call ends, even after the first line. Then choose a `costume`: `family`, `service`, `courier`, `officer`, `survey`, `banker`, `shop`, `airline` or `clinic`. If the caller hands over to someone else, put the new `costume` in that turn. `trick` names the scene in the toolbox that explains this call best.

**`news`** shows a real case after the practice, so that people see it is not made up. Every scam call needs one. Write the `headline` and the `story` in your own words, and make the story complete, because web pages disappear. Add the `date`, the `source` and the `link`. The police or the government is best: their pages stay longest. Every Monday, GitHub opens all the links. If a page is gone, it writes an issue: find a new link, or add `"gone": true`, and only the button goes.

**A real caller** has `"genuine": true`. They ask for no details and no money, and don't mind if you hang up and check.

## What makes a good call

- Write the way people really speak in Hong Kong. The English is a short helper line.
- One idea in each turn. Older eyes need large text, so the checker limits the length.
- Explain the trick. Never blame the person who believed it.
- End as soon as the caller asks for money.
- Say where the story comes from in `basedOn`.

Please read the [safety rules](SAFETY.md) before you start.

## Improve the toolbox

The words are in `tricks/`, one file for each scene, and the drawings are in `src/tricks.js`. The website is read in Cantonese, so give every source a name in Cantonese and in English. Every trick needs at least one official source and the day you checked it, or the checker rejects it.

## Other languages

Scams differ between communities, so please don't only translate these calls. Write new ones with people who speak the language and get those calls. Open an issue first, so we can plan it together.

## Save a version, and go back to it

For the owner. GitHub keeps every change, and a name such as `v1.0` marks a version that works well.

- **Save one:** on the main page, open **Releases**, then **Draft a new release**. In **Choose a tag**, type the next name, such as `v1.1`, and press **Create new tag**. Then press **Publish release**.
- **Go back to one:** open **Actions**, **Check and publish**, **Run workflow**. Type the name of the saved version and run it. The website shows it a few minutes later.
- **After that, repair the newest version.** The next change to `main` puts the newest version online again.

## Licence

By contributing you agree that your code is shared under [MIT](LICENSE), and your calls and guides under [CC BY 4.0](LICENSE-CONTENT.md).
