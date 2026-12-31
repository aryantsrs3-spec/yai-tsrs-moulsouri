# Parallax News

An original coverage-comparison newsroom prototype. The single job: group reporting about an event so readers can compare publishers and perspectives. It is not a truth detector.

## Start

1. Extract the entire ZIP, into one folder.
2. Install Node.js 18 or newer (https://nodejs.org/) if you do not already have it. No dependencies to install and no API keys or accounts are required.
3. Windows: double-click `START_WINDOWS.bat`. Mac: launch `START_MAC.command` (or run `bash START_MAC.command` in Terminal). Linux: `bash START_LINUX.sh`. On any platform you can also run `npm start` from this folder and open http://127.0.0.1:8787/.
4. Keep the terminal open while the app runs. Internet access is needed for live news. The included dated snapshot appears immediately, and live requests run in the background.

For a quick preview without Node.js, open `OPEN_PARALLAX.html`. This limited standalone mode may be unable to retrieve some feeds because of browser CORS restrictions. Use the full launcher for the complete network.

## What to do

- Select a story to see Left, Center, Right and Unrated coverage in separate lanes. Each article links to its publisher. Additional coverage searches run automatically when opening a story; use the deeper search to extend the comparison.
- Search a topic or filter categories. Find publishers in the directory. Coverage Gap shows which rated perspectives are missing in the currently retrieved set; it does not prove deliberate omission.
- Connections shows requests and live/cached/error statuses. The full-network sweep runs progressive batches. A 456-publisher directory, 254 configured direct RSS feed URLs, and five keyless aggregation adapters (Google News RSS, Bing News RSS, GDELT DOC, Hacker News Algolia and Spaceflight News API) are provided. Publishers are not 456 separate APIs; many are reached via aggregation searches. Some configured feed URLs may be unavailable. Rate limits, network blocks, regional availability and provider changes still apply. No unlimited service is promised.
- Source bias is an outlet-level label, not a claim about any individual article. Eighteen catalog entries have documented AllSides ratings; the others are explicitly Unrated. Read links under Methodology. Syndicated copies can share an origin. Story grouping is heuristic and can miss or misgroup reports. Only titles and short excerpts are processed; read original articles for context.
- The bundled December 31, 2026 snapshot is explicitly dated and never counted as current live news.

## AI Desk

Choose an actual AI engine, not a canned chatbot:

- **Browser native**: on compatible Chrome/Chromium browsers with LanguageModel available, use the built-in on-device model.
- **WebLLM**: download one of the supported small Qwen models once, using a WebGPU-capable browser. Adequate RAM, disk space and internet connection are needed. Model quality and device speed vary. https://webllm.mlc.ai/
- **Local Ollama**: if installed, run `ollama pull qwen2.5:3b` and keep Ollama running, then refresh models in the AI Desk. https://ollama.com/
- **ChatGPT handoff**: copy the current story context and question to use in your own ChatGPT session.

The AI uses retrieved news snippets, distinguishes source lean from article claims, and should acknowledge unknowns. It is not a person, and a person decides. AI output may still make mistakes. The assistant does not need secret cloud credentials, but local models may require setup and download.

## Checks and limitations

`npm test` runs the included automated tests with fixture data (no internet needed). The live network and remote model downloads depend on the machine and provider availability. Server mode is the recommended configuration. The optional Vercel configuration routes the root-level API handler files, but has not been deployed/tested; GitHub Pages alone is static hosting and supports only the limited browser-only mode; its local Ollama adapter is unavailable in cloud hosting.
