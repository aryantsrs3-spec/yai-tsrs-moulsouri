# Parallax News — live coverage edition

An original multi-source newsroom, not a fact checker. All files are in one folder; the ZIP is flat and can be uploaded to GitHub directly.

## Start
- Install Node.js 18+ if needed. Extract all files together; no npm installation is needed. Windows: run START_WINDOWS.bat. macOS: run START_MAC.command (or bash START_MAC.command). Linux: bash START_LINUX.sh. Any OS: npm start and open http://127.0.0.1:8787/.
- The site starts with a clearly dated starter snapshot, then loads a stream of actual live headlines, feed-supplied photographs, and excerpts. Click any story to see its coverage; click an article to open its publisher's website or the news redirect.
- Live mode automatically walks the feed batches, with bounded requests, cached results and retry backoff. It cycles while the page remains open; browser background throttling and serverless lifetimes apply. Use Pause/Resume or Refresh. Selecting a story also triggers rotating coverage searches. It is not an always-running 24/7 cloud crawler.
- GitHub Pages and OPEN_PARALLAX.html only support the limited browser-direct mode (some feeds are blocked by CORS). For the entire feed network, deploy to Node.js hosting or a compatible serverless host. The included Vercel configuration is a starting point, not a verified deployment.

## Coverage
459 publisher entries, 254 configured direct RSS URLs, five keyless aggregators (Google News RSS, Bing News RSS, GDELT, Hacker News Algolia and Spaceflight News). Many publishers are reached through grouped searches rather than independent APIs. There is no guaranteed unlimited API. Providers may rate limit, change or block requests. News images appear whenever a feed or aggregator supplies an actual image URL; others are labeled unavailable. No generic stock picture is presented as an event photograph.
 
The comparison calculates the percentage split of unique retrieved publishers with Left, Center, Right and Unrated categories. The extractive evidence brief highlights shared headline terms, selected snippets with links, and distinctive wording in each lane. It uses no AI quota and does not fill in missing perspectives. Grouping is a similarity heuristic, not an assertion that every match is correct. Syndicated reports can share an origin. Counts are sample counts, never a claim about all global coverage.

36 catalog entries have documented AllSides written-news outlet ratings checked on 31 Dec 2026, including the additional individual ratings linked in the directory. These labels reflect a U.S. political frame and do not measure article accuracy. Unknown and opinion items remain unrated. Read https://www.allsides.com/media-bias/ratings for methodology.

## Gemini (recommended hosted AI)
The supplied key was tested with the model list and a short response: Gemini 3.1 Flash-Lite responded; 2.5 Flash-Lite returned HTTP 404. The secret is deliberately NOT in this repository or ZIP.
- Local use: copy .env.example to .env, paste the key in the GEMINI_API_KEY variable, and restart the server. .env is ignored by Git. Keep API keys private. Rotate an exposed key.
- Vercel: in the project's environment variable settings, set GEMINI_API_KEY and AI_ACCESS_TOKEN (choose a private access code), then redeploy. Enter that access code in the AI Desk when requested. Never put the key in app.js, index.html, the public repo, or a client-side variable.
- The server discovers available Flash-Lite models and prefers the verified lightweight 3.1 Flash-Lite; other stable Flash-Lite models can be tried if a model is unavailable. Cloud AI calls require user interaction; constant news ingestion does not spend AI quota. Model eligibility/free access depends on the account. Quota caps here are best-effort per running server instance; verify provider project quotas and billing. No guarantee of unlimited free usage.
- Optional OpenRouter: set OPENROUTER_API_KEY. It calls openrouter/free only; free availability and limits apply. If Gemini is unavailable or rate limited, the configured free router may be used and the response labels the actual provider. No automatic paid fallback.
- Optional OVHcloud: production AI Endpoints are token-metered. Only explicitly enable via ALLOW_PAID_AI=1 plus OVH_AI_TOKEN, OVH_AI_BASE_URL (official HTTPS base from your OVH dashboard), and OVH_AI_MODEL. No OVH credentials included; no OVH usage tested.
- Local alternatives: Gemini Nano when available in compatible Chromium, WebLLM Qwen 2.5 0.5B/1.5B (requires WebGPU + model downloads), or Ollama on your machine (e.g. ollama pull qwen2.5:3b). These do not require hosted AI keys. Local model support depends on your hardware.

The AI is an AI, not a person. A person decides. Hosted analysis sends public story evidence and your question to the selected provider. Do not enter private personal information. The evidence brief works even if AI is offline. Models can hallucinate; open the original source to verify.

## Tests
Run npm test for parser, source rating, deduplication, clustering, evidence summary, frontend, polling and provider tests. The live network, image availability and model quotas depend on your environment. Verify your own deployment and access controls.
