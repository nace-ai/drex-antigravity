<a href="https://nace.ai"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark.gif">
  <img src="docs/assets/hero-light.gif" alt="Drex for Antigravity CLI, by Nace.AI: decisions your agent can branch on. Animated: the user asks Antigravity CLI to review PR #318, which bumps payments-sdk from 4.2 to 5.0. The model calls drex_decide with the PR as state and three questions, and Drex answers in 195 ms: safe, yes at 0.005; action, revise at 0.972; risk, a score of 2.34 (high). The model asks for changes. Each answer is a bar per option. The session is scripted; Drex's numbers are a real drex-max-v2 response.">
</picture></a>

[![Discord: nace-ai](https://img.shields.io/badge/-nace--ai-0c9c78?labelColor=12120f&style=flat-square&logo=discord&logoColor=white)](https://discord.com/invite/nace-ai)
[![X: @NaceAI](https://img.shields.io/badge/-%40NaceAI-0c9c78?labelColor=12120f&style=flat-square&logo=x&logoColor=white)](https://x.com/NaceAI)
[![LinkedIn: Nace AI](https://img.shields.io/badge/-Nace_AI-0c9c78?labelColor=12120f&style=flat-square&logo=data:image/svg%2Bxml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU%2BTGlua2VkSW48L3RpdGxlPjxwYXRoIGZpbGw9IndoaXRlIiBkPSJNMjAuNDQ3IDIwLjQ1MmgtMy41NTR2LTUuNTY5YzAtMS4zMjgtLjAyNy0zLjAzNy0xLjg1Mi0zLjAzNy0xLjg1MyAwLTIuMTM2IDEuNDQ1LTIuMTM2IDIuOTM5djUuNjY3SDkuMzUxVjloMy40MTR2MS41NjFoLjA0NmMuNDc3LS45IDEuNjM3LTEuODUgMy4zNy0xLjg1IDMuNjAxIDAgNC4yNjcgMi4zNyA0LjI2NyA1LjQ1NXY2LjI4NnpNNS4zMzcgNy40MzNjLTEuMTQ0IDAtMi4wNjMtLjkyNi0yLjA2My0yLjA2NSAwLTEuMTM4LjkyLTIuMDYzIDIuMDYzLTIuMDYzIDEuMTQgMCAyLjA2NC45MjUgMi4wNjQgMi4wNjMgMCAxLjEzOS0uOTI1IDIuMDY1LTIuMDY0IDIuMDY1em0xLjc4MiAxMy4wMTlIMy41NTVWOWgzLjU2NHYxMS40NTJ6TTIyLjIyNSAwSDEuNzcxQy43OTIgMCAwIC43NzQgMCAxLjcyOXYyMC41NDJDMCAyMy4yMjcuNzkyIDI0IDEuNzcxIDI0aDIwLjQ1MUMyMy4yIDI0IDI0IDIzLjIyNyAyNCAyMi4yNzFWMS43MjlDMjQgLjc3NCAyMy4yIDAgMjIuMjIyIDBoLjAwM3oiLz48L3N2Zz4%3D)](https://www.linkedin.com/company/nace-ai/)

An [Antigravity](https://antigravity.google/product/antigravity-cli) plugin that adds `drex_decide`, a tool the model
calls to get calibrated decisions from Drex: a yes/no probability, a pick from options, or a score on a scale.

[Drex](https://nace.ai) is Nace's decision model. Drex Max v2 ranks 4th of 38 on the
[Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index) v2.1
(15 Dec 2026).

## Install

You need [Antigravity CLI](https://github.com/google-antigravity/antigravity-cli) and Node.js 20.3 or later.

```bash
agy plugin install https://github.com/nace-ai/drex-antigravity
```

The plugin installs turned off, because it needs your Drex API key first. Get a key by signing in at
https://console.nace.ai/dashboard and creating one under **API Keys**. New accounts get $5 of credit. Then start `agy`,
type `/plugin`, select **drex**, press Space, paste the key and press Enter. Check it with `agy plugin list`: the line
should read `drex (enabled, 0.1.0)`.

Antigravity keeps the key in `~/.gemini/config/config.json` (readable only by you). To change it, turn the plugin off
and on again in `/plugin`: the dialog shows the saved key, unmasked, so you can replace it.

Then ask for a judgement call, for example: *"Use Drex: is this stack trace a regression or a flaky test?"*

If you moved from Gemini CLI with `agy plugin import gemini` and had
[drex-gemini-cli](https://github.com/nace-ai/drex-gemini-cli) installed, run `agy plugin uninstall drex` first. The
imported copy never receives your key in Antigravity, and both plugins are named `drex`.

## The tool

`drex_decide` takes a `state` (the situation, sent in full) and one or more `questions`, keyed by ids you choose:

| Type | Question | Answer |
|---|---|---|
| `noul` | `{"type":"noul","instructions":"Is this urgent?"}` | the probability of yes |
| `choice` | `{"type":"choice","instructions":"Which team?","criteria":{"billing":"...","tech":"..."}}` | the option, with per-option probabilities |
| `score` | `{"type":"score","instructions":"How severe?","criteria":["low","medium","high"]}` | a score on the scale, lowest level first |

The result is a one-line summary, then Drex's full response as JSON:

```
is_urgent: noul 0.989 | route: choice billing (0.980) | severity: score 2.22 (high)
{"model":"drex-max-v2","answers":{...},"usage":{...},"request_id":"req_..."}
```

Errors (a bad input, a missing or rejected key, rate limits after two retries) come back as an error result, so the
agent keeps going. The shared contract is [`SPEC.md`](https://github.com/nace-ai/drex-agent-tools/blob/main/SPEC.md)
in `nace-ai/drex-agent-tools`; `test/` replays its fixtures.

## Configuration

| Variable | Default | |
|---|---|---|
| `DREX_API_KEY` | (required) | your Nace API key, entered in `/plugin` |
| `DREX_MODEL` | `drex-latest` | the model when the call names none |
| `DREX_BASE_URL` | `https://console.nace.ai` | the API host |

`DREX_MODEL` and `DREX_BASE_URL` are read from the shell that starts `agy`.

## What it sends

Each call is one `POST https://console.nace.ai/v1/systemone` with your key, the `state` and the `questions`, and
nothing else from your session. It names itself with `X-Nace-Client: drex-antigravity/<version>`, so its usage shows
up as its own channel, and passes on the name your MCP host gives itself as `X-Nace-Agent` (Antigravity CLI sends
`antigravity-client`), so Drex can tell which agent made the call.

## Limits

- Tested with Antigravity CLI 1.5.31 on macOS. The Antigravity App shares installed plugins with the CLI, but this
  plugin has not been tried there or in Remote Agents.
- The server is a local Node.js script, so Node.js 20.3 or later must be on your `PATH`. Antigravity CLI does not bring
  its own Node.
- The model decides when to call `drex_decide`; nothing calls it automatically.

## Development

```bash
npm test                                  # no dependencies to install
agy plugin validate . --strict            # check the manifests the way the Marketplace does
agy plugin install .                      # use this checkout in Antigravity
```

## Support

For questions or support, reach out in the Nace Discord: https://discord.com/invite/nace-ai

X: https://x.com/NaceAI

LinkedIn: https://www.linkedin.com/company/nace-ai/

## License

Apache-2.0
