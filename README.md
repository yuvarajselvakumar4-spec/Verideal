# VeriDeal AI — Vercel Deployment Guide

1. Create a free account on **openrouter.ai** and generate an API key (`sk-or-v1-...`).
2. Create a free account on **github.com**, create a new repository (e.g., `verideal-ai`), and upload all files from this folder (`public/`, `api/`, `package.json`, `vercel.json`).
3. Create a free account on **vercel.com**, click **Add New -> Project**, and import your `verideal-ai` GitHub repository.
4. In Vercel **Settings -> Environment Variables**, add:
   - Name: `OPENROUTER_API_KEY`
   - Value: your `sk-or-v1-...` key
   *(Optional)* Add `OPENROUTER_MODEL` = `openrouter/free` (or any paid model like `anthropic/claude-sonnet-4` once subscribers join).
5. Click **Deploy** — your live global URL (`https://verideal-ai.vercel.app`) is ready!
