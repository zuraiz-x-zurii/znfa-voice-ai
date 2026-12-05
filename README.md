# ZNFA Voice AI

A responsive text-to-speech web app with a dark studio interface. Speech is generated through the ElevenLabs API; the API key stays on the server.

## Requirements
- Node.js 18 or newer
- An ElevenLabs account and API key with Text to Speech access

## Run on your computer
1. Extract this ZIP.
2. Open a terminal in the extracted `znfa-voice-ai` folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Open `.env` and replace `your_api_key_here` with your ElevenLabs API key.
6. Run `npm start`.
7. Open `http://localhost:3000` in your browser.

## Publish online
Deploy this folder to a Node.js host such as Render or Railway. Set the start command to `npm start` and add these environment variables in the host dashboard:
- `ELEVENLABS_API_KEY` = your private API key
- `NODE_VERSION` = `20` (if the host asks for it)

Then open the HTTPS URL provided by the host.

## Important
- Never share your API key in chat or put it in browser-side files.
- Voice availability and supported languages depend on your ElevenLabs account, selected voice, and plan.
- API usage may consume credits or incur charges. Check your account's plan and usage before generating large amounts of audio.
- This starter does not include user accounts, payments, or a persistent audio library.
