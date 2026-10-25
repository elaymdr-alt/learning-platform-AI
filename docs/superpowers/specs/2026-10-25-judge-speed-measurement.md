# Lab judge: model speed measurement (2026-10-25)

Script: `npx tsx scripts/academy/measure-judge.mts` (local 9router; 2 short Persian judge prompts, each run twice, `temperature: 0`).
The judge must answer a small JSON verdict in a few seconds inside a conversation.

| model | median ms | valid JSON |
|---|---|---|
| G | 6520 | 4/4 |
| code-free | 34421 | 0/4 |
| ollama/gpt-oss:120b | 25520 | 3/4 |
| gemini/gemini-3.8-flash | 72859 | 2/4 |
| gemini/gemini-3.5-flash-lite | 5225 | 4/4 |
| cf/@cf/meta/llama-3.3-70b-instruct-fp8-fast | 4388 | 0/4 |
| oc/ling-3.1-flash-free | 2059 | 0/4 |

Decision: use `G` (6.5 s, 4/4 valid) as the judge model; `gemini/gemini-3.5-flash-lite` (5.2 s, 4/4) is the alternative. Models that answer fast but never produce the JSON contract (`oc/ling-3.1-flash-free`, the Llama on `cf`) are unusable. The page shows a progress state while the judge works. Four calls per model is a small sample; re-measure if the judge prompt changes.
