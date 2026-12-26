# For teachers and researchers

## The data

`calls.csv` has one row for each thing the caller says, in Cantonese and English. `calls.json` has the same content. Both are made by `npm run build`, and are on the website: [calls.csv](https://spual7.github.io/cantonese-scam-drill/calls.csv) and [calls.json](https://spual7.github.io/cantonese-scam-drill/calls.json).

You may use them for any purpose if you give credit ([CC BY 4.0](../LICENSE-CONTENT.md)). On GitHub, choose **Cite this repository** for the reference.

These are written scripts, not recordings of real calls. `based_on` says where each story comes from. `gets` is what the caller learns or takes if the person goes along, `loss` says how (`knows`, `trust` or `gone`), and `gave_it_away` is what the person said.

## Labels

`step` is what the caller is after: **trust**, **details** or **money**.

`tactic` is how they do it:

| Label | Meaning | Example |
| --- | --- | --- |
| `familiarity` | Acts like someone you know | “Don’t you know my voice?” |
| `gift` | Offers something free | “You get a gift voucher.” |
| `care` | Acts kind, then asks | “Take good care of yourself. Which bank do you use?” |
| `false-help` | Offers to fix the problem they made up | “Don’t worry, I’ll cancel it now.” |
| `authority` | Claims official power | “I’m a customs officer.” |
| `problem` | Makes up a problem | “Customs is holding your parcel.” |
| `fear` | Threatens you | “Pay the fine today, or you’ll be arrested.” |
| `urgency` | Leaves no time to think | “Please hurry!” |
| `secrecy` | Cuts you off from help | “Don’t tell anyone yet.” |
| `routine` | Makes a risky step sound normal | “It’s our security procedure.” |
| `none` | Nothing: this caller is real | “A reminder: your check-up is on Wednesday.” |

These are the author's working labels, not a tested coding scheme. Better ones are welcome.

## Why it works this way

| Choice | What it is based on | How strong |
| --- | --- | --- |
| One caller is real | Older adults who practised clicking the warning signs in scam emails then did worse on genuine emails than a control group: 45% right, against 60% ([Alberts et al., 2026](https://castel.psych.ucla.edu/wp-content/uploads/sites/111/2026/06/Spot-the-Scam-Identifying-Email-Scams-and-Scam-Susceptibility-in-Younger-and-Older-Adults-2026.pdf)) | One study, 108 older adults, emails and not calls |
| One scammer, many costumes | A warning about a different scam still made people less likely to accept a mock scam call after four weeks. A warning about the same scam no longer did ([Scheibe et al., 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4199235)) | 511 past fraud victims in the US. The difference between two and four weeks was not significant |
| The explanation follows each reply | Only the group that was told what was right straight after each answer did better than people with no training: 8.93 of 12, against 8.11 ([Robb and Wendel, 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9786522)) | 712 adults in the main comparison, online messages |
| “Practise again in three months” | The effect of a three-minute lesson was almost gone after six months, unless people had a reminder at three ([Burke et al., 2021](https://gflec.org/wp-content/uploads/2021/04/Burke-Kieffer-Mottola-Perez-Arce-Can-Educational-Interventions-Reduce-Susceptibility-to-Financial-Fraud-CB2021.pdf)) | 1,976 US adults, investment fraud |
| Scenes move only on a tap, and never loop | Across 61 studies, animation beat still pictures by a small amount ([Berney and Bétrancourt, 2016](https://archive-ouverte.unige.ch/unige:92234)) | Mostly not older people. The scenes also work as still pictures |
| “Practice” at the start, “scam” only at the end | Singapore's national exercise works in a similar way: people sign up first, and the pretend calls come at any time in the next six months ([CSA, 2026](https://www.csa.gov.sg/news-events/events/national-simulated-scams-exercise/)) | A design choice. We found no study that tests it with older people. The surprise call goes one step further: it doesn’t show the name of the call either |
| No points, badges or timers | A design choice, to keep it calm | Opinion |

None of these studies tested a tap-through phone call with older Cantonese speakers. That is still to do.

## Ways to use it

- **Education:** play one call with a class or a group. Stop after each line and ask, “What does the caller want now?”
- **Social behaviour:** when do people hang up, and does it help to practise with a family member?
- **Communication:** how do callers build trust and answer doubt? Compare `caller` with `caller_if_doubted`.
- **Design for older people:** which words, sizes and voices work best?

## What others have found

- Deng, Chen, Liao, Li and Zou (2026), [Experiencer, Helper, or Observer: Online Fraud Intervention for Older Adults Through a Role-based Simulation Approach](https://doi.org/10.1145/3772318.3791003), CHI ’26. People who played or helped spotted more signs than people who only read. A month later there was no clear difference.
- Lam, Lau, Tsang, Kwok and Shum (2026), [The use of IT-safety and coping measures against cybercrimes among older adults in Hong Kong](https://doi.org/10.3389/fsoc.2026.1739787), Frontiers in Sociology 11. Focus groups with 142 people aged 55 or older.
- Chung and Yeung (2023), [Reducing older people’s risk of fraud victimization through an anti-scam board game](https://doi.org/10.1080/08946566.2023.2240005), Journal of Elder Abuse & Neglect 35(2–3).
- Li, Wong, Manning and Yeung (2022), [Financial Fraud against Older People in Hong Kong](https://doi.org/10.3390/ijerph19031233), IJERPH 19(3). A survey of 1,061 older people.
- Chen (2020), [“You are in Trouble!”: A Discursive Psychological Analysis of Threatening Language in Chinese Cellphone Fraud Interactions](https://pmc.ncbi.nlm.nih.gov/articles/PMC7447206), International Journal for the Semiotics of Law.

Nobody has tested yet whether this drill changes what people do in a real call.

## Similar tools

This is not the first tool of its kind, and some of the others also copy a ringing phone. What differs here is the combination: a phone call that you answer, in Cantonese, based on scams in Hong Kong, on a web page with nothing to install.

**Hong Kong**

- [SilverGuard](https://www.hk01.com/article/60341733) (2026): a student's app for older people that copies call and message screens. It was in English only in April 2026, with Chinese planned.
- [ScamDrill HK](https://github.com/matthewksc1219/scamdrill-hk) (2026): 18 written scam stories for older people and families, in three languages. Open source.
- [Consumer Council and Hong Kong Monetary Authority game](https://www.consumer.org.hk/snp/vr) (2025): credit card scams, including one by phone. In Chinese, on a computer.

**Singapore**

- [ScamGym](https://github.com/ripjkgaming/scamgym-fused) (2026): you talk to a pretend scammer out loud. Made for older people, in English, Mandarin, Malay and Tamil.
- [National Simulated Scams Exercise](https://www.csa.gov.sg/news-events/events/national-simulated-scams-exercise/) (2026): automated calls that copied fake officials, for people who signed up.

**Elsewhere**

- [ScamDrill – Fraud & Scam Guard](https://play.google.com/store/apps/details?id=com.scamdrillapp.android&hl=en) (India, English and Hindi): an Android app with practice calls, messages and emails.
- [Kena Scam](https://github.com/Collaboration95/kena-scam) (English and Tamil) and [Scam Drill](https://github.com/duongnq2798/scam-drill) (English and Vietnamese): hackathon projects.

## Before you run a study

1. Get approval from your ethics board before you collect anything from people.
2. Tell people that it is practice, before it starts. No surprise calls.
3. Let them stop at any time, and talk with them afterwards.
4. Never collect real ID numbers, bank details or codes.
5. The page saves no answers, so plan your own consent form and way of taking notes.
6. Test again after a few weeks, because the effect may fade.

Planning something? Open an issue. We would like to hear about it.
