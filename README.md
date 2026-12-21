<div align="center">

# /demo-website

**A Claude skill that builds a clickable app prototype you can show on Monday. No backend, no design tool, demo data only.**

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![Claude Code](https://img.shields.io/badge/Claude%20Code-plugin-black)
![Static site](https://img.shields.io/badge/output-static%20site-blue)

[Deutsch](README.de.md)

<img src="docs/preview.gif" alt="Clicking through a prototype made with /demo-website: log in as a parent, offer three seats, done" width="100%">

</div>

You have an idea for an app and a meeting on Monday. Slides explain it, a prototype convinces. This skill gives Claude a tested way to build something people can actually click through.

> "Build me a clickable prototype for our youth football club's carpool app"

You get a static site that feels like a real app:

- **One click login** as different people (parent, coach, admin), each with their own start screen
- **Real flows** that change data: create, send, approve, with toasts and confirmations
- **Laptop and phone side by side**, both live, plus single views
- **Demo data** that reads like real life, a smooth map, no backend
- **Checked** with screenshots and a real phone size before you see it

<img src="docs/demo-website.jpg" alt="The example prototype: laptop and phone side by side" width="100%">

## Why it looks good

Most AI prototypes look like AI prototypes. The skill encodes what fixed that in practice:

- **One flow, finished.** Better one complete path from start to success than ten half screens.
- **Short text.** Labels a real app would use, not marketing copy.
- **Restraint.** No pills everywhere, no glow, no emoji decoration, no invented stats.
- **Honest.** Demo data stays demo data. It never pretends to be an official product of a real organization.

## Install

**Claude Code (plugin)**

```
/plugin marketplace add suhaan89/demo-website
/plugin install demo-website@demo-website
```

**Claude Code (manual):** copy `skills/demo-website` into `~/.claude/skills/`.

**Claude apps:** download `demo-website.skill` from [Releases](../../releases) and upload it where you manage your skills.

**Requirements:** Node.js 18+. For the screenshot checks: Playwright with Chromium (`npm i -D playwright && npx playwright install chromium`).

## Make it yours

The skill reads an optional `profile.md` next to its `SKILL.md`: your name, your projects, brand colors, words you never want to see. Copy `profile.example.md` to `profile.md` and fill in what you like. `profile.md` is in `.gitignore`, so it never ends up in a public repo.

## Try the example

[`examples/carpool-demo`](examples/carpool-demo) was made with `/demo-website` for a made-up youth football club. Parents offer seats, other parents ask for one, the coach confirms who rides with whom.

```
node skills/demo-website/scripts/serve.mjs examples/carpool-demo 8765
```

Then open http://127.0.0.1:8765 and switch between laptop, phone and both.

## Tested

The skill was run on 4 realistic tasks with and without it, and graded on fixed checks (flows work, phone size, honesty, short text). With the skill: 100%. Without: 81%. One run per task, so read it as a direction, not as statistics. One of the tasks, with made-up data, is in `skills/demo-website/evals/`.

## Turn it into a video

[**/demo-vid**](https://github.com/suhaan89/demo-vid) takes a prototype like this and makes a 60 fps launch video from it, without recording the screen.

## Language

The skill instructions are written in German. Claude follows them in any language and answers in yours.

## Contributing

Issues and pull requests are welcome, especially design rules and patterns that make results look less generic. Please keep example data made up.

## License

[MIT](LICENSE). Example photos in the prototype are loaded from Unsplash under the Unsplash License.
