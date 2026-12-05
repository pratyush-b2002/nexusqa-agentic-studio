# NexusQA — Industrial Agentic QA Framework

Deployable on **Vercel** in 30 seconds and installable as a **Progressive Web App (PWA)** on Windows, macOS, iOS, and Android handheld devices.

## Quick Deploy to Vercel
1. Unzip `nexusqa-vercel-starter.zip` and open the folder:
   ```bash
   cd nexusqa-vercel-starter
   npx vercel --prod
   ```
2. (Optional) Add `GEMINI_API_KEY` in your Vercel Project Settings → Environment Variables to enable live LLM synthesis via `/api/run-agent`.

## Install as App (PC & Handheld)
- **Desktop (Chrome / Edge)**: Open your deployed Vercel URL and click the **Install NexusQA** icon in the address bar.
- **iOS (Safari)**: Tap **Share → Add to Home Screen**.
- **Android (Chrome)**: Tap **Install App** from the browser menu.

## Included Engine Starters (`engines/`)
- `engines/SelfHealingLocator.cs` — Selenium 4 (.NET 8 / NUnit) Shadow DOM & fallback locator helper.
- `engines/selfHealing.spec.ts` — Playwright TypeScript resilient ARIA + `data-testid` starter.
