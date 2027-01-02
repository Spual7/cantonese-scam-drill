# 防騙練習電話 · Cantonese scam drill

Practise a scam phone call in Cantonese before a real one. It is free and runs in the browser of your phone or computer, with nothing to install.

![Three phone screens in Cantonese. First, a list of practice calls. Then a very polite caller gives a staff number. Then the costume is off, and a list shows what the scammer took.](docs/images/screens.png)

**[Try it](https://spual7.github.io/cantonese-scam-drill/)** · [What is social engineering?](https://spual7.github.io/cantonese-scam-drill/social-engineering.html) · [Spot a fake website](https://spual7.github.io/cantonese-scam-drill/fake-websites.html) · [Share a call you received](CONTRIBUTING.md) · [For teachers and researchers](docs/RESEARCH.md) · [Tried it? Give feedback](https://docs.google.com/forms/d/e/1FAIpQLSdco3elhg0pIrrsF8oUwW4MBiR-Hb5kLFb1qg3P-wuCKmCC4A/viewform)

The phone rings. You choose a reply, or hang up. When the call ends, it says that this was a practice scam call. Then the costume comes off, and you see what the caller got from you. Asking “Is it from my daughter?” already tells a stranger that you have a daughter.

**中文簡介：** 呢個係廣東話防騙練習。你會接到扮嘅騙徒電話，揀你會點答，或者直接收線，再睇吓佢知咗啲咩、攞咗啲咩。手機、電腦都用得，唔使裝 App。唔收錢，亦唔會記低你嘅答案。收過騙徒電話？[話我哋知](CONTRIBUTING.md)，唔識寫程式都得。

## What is inside

| Part | What it does |
| --- | --- |
| Eight calls | Seven scams, and one real caller. Two of them follow police alerts from late 2026: the very polite customer service with a staff number, and the cancelled flight. People also need to practise trusting the right call. |
| 隨機來電 Surprise call | Rings without saying which call it is, or whether it is real |
| 騙徒衣櫃 The scammer’s wardrobe | Officer, courier, airline, grandson: a new costume, but the same scammer every time |
| 佢想知、想攞嘅嘢 What they were after | Shows what the caller learned and took, and which words gave it away. Then you can hang up one step earlier. Every row is read aloud and lights up, for people who hear better than they see. |
| 騙徒工具箱 The scammer’s toolbox | Six short scenes explain fake caller ID, one-time codes, leaked details, copied voices, fake links and spying apps, with no technical words |
| 咩係社交工程？ What is social engineering? | One page in plain words. Scammers target people, not computers. How they know your name, and how AI copies a voice, a face or a photo. Press 讀畀我聽 and it reads itself aloud in about two minutes while the pictures move, so an elderly centre can show it on a big screen. |
| 真人真事 A true story | Every scam call ends with a real case from the police, the government or the news, told in two short sentences, with a link. The story stays even if the newspaper takes its page away. |
| Your own words | Choose how you will hang up and say it out loud. The second round has no words on the screen, like a real call. |
| If it already happened | What to do now, from the police, the banks and the regulators |

It ends with three steps, in the words of a [Hong Kong Police video](https://www.youtube.com/watch?v=n2QGFHmYgw8), 「停、查、問」: 停 stop and hang up, 查 fact check with a number you already know, and 問 ask your family or the police helpline.

The website is in Cantonese. Tap **English** at the top, or open [this link](https://spual7.github.io/cantonese-scam-drill/?english), to see English under every line.

## Why

In 2025, people aged 60 or above were 44% of the phone scam victims who lost money in Hong Kong. They lost HK$713 million. Yet 83% of people aged 61 to 70 believed they could easily spot a scam. ([Legislative Council Secretariat, June 2026](https://app7.legco.gov.hk/rpdb/en/uploads/2026/ISSH/ISSH18_2026_20260605_en.pdf))

Practice may teach more than advice does. In a 2026 study of 144 older adults in China, people who played through a simulated scam, or helped someone through one, spotted more warning signs than people who only read about scams. A month later there was no clear difference between the groups, so practice probably has to repeat. ([Deng et al., CHI 2026](https://doi.org/10.1145/3772318.3791003))

The design follows other studies too: see [why it works this way](docs/RESEARCH.md#why-it-works-this-way). This drill itself has not been tested in a study yet.

## Help make it better

- **You received a scam call?** Use the **Suggest a call** form under [Issues](https://github.com/Spual7/cantonese-scam-drill/issues/new/choose). No code needed.
- **You have a voice?** Every caller has a [natural computer voice](voices/README.md) of their own. A real person still sounds better, so lend yours. The [recording page](https://spual7.github.io/cantonese-scam-drill/record.html) does the rest.
- **You write code?** Every call is one file in [`calls/`](calls). Copy `calls/survey.json`, write your call and run `npm run check`. It tells you in plain words what to fix.

The full guide is in [CONTRIBUTING.md](CONTRIBUTING.md), and the rules that keep people safe are in [SAFETY.md](SAFETY.md).

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```sh
npm run build          # makes dist/index.html, one file that also works offline
npm test               # checks the rules
npm install && npm run test:screens   # clicks through every path, needs Google Chrome
```

## How it works

```mermaid
flowchart LR
  calls["calls/*.json<br>one file per call"] --> check["check.mjs<br>shape, story, safety"]
  tricks["tricks/*.json<br>one file per trick, with sources"] --> check
  check --> build["build.mjs"]
  src["src/<br>page, style, drawings, app"] --> build
  voices["voices/<br>one recording per line"] --> build
  build --> page["dist/index.html<br>the calls, in one file that works offline"]
  build --> social["dist/social-engineering.html<br>how scammers trick people, and six moves they use"]
  build --> fake["dist/fake-websites.html<br>how to spot a fake website, with an invented bank"]
  build --> data["dist/calls.csv and calls.json<br>for teachers and researchers"]
```

| Choice | Reason |
| --- | --- |
| Files, not a database server | Free to run, nothing to break into, and everyone can review each change. A server would only be needed to store people’s answers, and this project stores none. |
| Contributed text is not trusted | It is checked before the build and escaped on the page. A content security policy lets the page run only its own script, and contact no other website except the visitor counter. See [SECURITY.md](SECURITY.md). |
| Visits are counted, people are not | The website counts visits, started calls and finished calls with [GoatCounter](https://www.goatcounter.com/), so we know whether anyone uses it. A link in a post can end with a label, such as `?ref=threads-police`, and GoatCounter then lists that label under “Top referrers”. No cookies, and never an answer. If you copy the project, put your own counter in `src/site.json`, or delete that line. |
| Easy to find | Each page has one official address, a title with the words that people really search for, and a description in [schema.org](https://schema.org) words. `sitemap.xml` lists the pages. After each update, `scripts/tell-search.mjs` tells the search engines of [IndexNow](https://www.indexnow.org/). |
| No source, no lesson | The checker rejects a trick that has no official source and date. The page about social engineering lists its sources too. |
| No framework, no image files | The drawings are code. Each page is one file of about 220 KB or less, so it can be copied to a USB stick and used without internet. Copy the `voices` folder too, or the phone’s own voice speaks. |
| Cantonese first | The calls are for Cantonese speakers, so everything is in Cantonese. English is one tap away, for family, teachers and reviewers. |
| Only a Hong Kong voice | Recorded lines play first. For the rest, if the device has several voices, the most natural one speaks. If it has none, the call shows as text. A Mandarin voice reading Cantonese would sound wrong. |
| The risky reply moves around | If it always stayed on top, people could pass by tapping the same place every time. |

## Ideas for next steps

- **Helper mode:** guide a friend who is on the call.
- **More calls:** fake bank staff, job offers, investment tips. And more real callers.
- **More people:** students and new arrivals. In 2025, 82% of fake-official victims in Hong Kong were under 60.
- **More places:** older people in Singapore and Malaysia speak Cantonese too, but they need their own calls and helplines.
- **Other languages:** new calls written with each community, not translations, because scams differ.
- **A real phone call**, for people who agree first.
- **A study** of whether practice changes what people do.

## About

Made by [John Lam](https://www.linkedin.com/in/johnlamcw/). This is an independent project, not connected to the police, Customs, banks or any company. If you are worried about a call in Hong Kong, ring the police Anti-Scam Helpline on 18222 for advice.

Code: [MIT](LICENSE). Calls, tricks, drawings, recordings and guides: [CC BY 4.0](LICENSE-CONTENT.md). Typeface: Atkinson Hyperlegible Next, [SIL Open Font License](src/fonts/OFL.txt).
