# Security

## Report a problem

Please use **Security > Report a vulnerability** on this repository's page. Don't open a public issue for a security problem.

## What could go wrong

| Risk | What protects people |
| --- | --- |
| Someone adds a call that contains code | The checker rejects it, the page escapes all text, and the content security policy lets the page run only its own script |
| A formula hidden in the data runs in a spreadsheet | The checker rejects text that starts with `=`, `+`, `-` or `@` |
| A build tool is taken over | The page has no dependencies. The one test tool is locked to an exact version, and GitHub Actions are locked to exact commits with the fewest permissions they need |
| Personal data leaks | The page collects nothing and contacts no other website. It keeps three settings in the browser: sound, English and text size. Some browsers use an online voice, so they send the practice words, never a name or a number, to their maker to be read aloud |
| A recording is misused | Only people who said yes record a voice. The [recording page](src/record.html) sends nothing: the person downloads the file and decides |
| Someone uses the project to frighten people | [Safety rules](SAFETY.md): ask first, stop at any time, no real names or numbers, and the call ends at money |

## What we can't prevent

Anyone may copy this project and change it. Only trust the address in the [README](README.md).
