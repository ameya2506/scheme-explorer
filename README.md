# Government Schemes Explorer

A lightweight, multilingual website to browse government schemes by state and type, with Text-to-Speech support. Deployable on Vercel.

## Quick start

### Local Development
- Open `index.html` in your browser. No build step is required.

### Vercel Deployment
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory
3. Follow the prompts to deploy

Or connect your GitHub repository to Vercel for automatic deployments.

## Features

- Filter by state and scheme type
- Text search across name, description, eligibility, and benefits
- Multilingual UI: English (`en`), Hindi (`hi`), Tamil (`ta`), Telugu (`te`), Marathi (`mr`), Gujarati (`gu`), Kannada (`kn`), Malayalam (`ml`), Odia (`or`)
- Text-to-Speech (TTS) support for scheme descriptions
- YouTube tutorial integration
- Responsive, accessible cards layout
- Deployed on Vercel with serverless TTS API

## Structure

- `index.html` — main page and UI skeleton
- `data.js` — scheme data (demo entries)
- `i18n.js` — translation strings and helpers
- `app.js` — filter logic and rendering
- `styles.css` — styles
- `api/tts.py` — Text-to-Speech API endpoint
- `vercel.json` — Vercel deployment configuration
- `package.json` — Node.js dependencies
- `requirements.txt` — Python dependencies

## Add more schemes

Append entries in `data.js`. Each scheme uses this shape:

```js
{
  id: "unique-id",
  state: "Tamil Nadu", // Use "All India" for central schemes
  type: "Education",    // e.g., Education, Health, Agriculture, Women & Child, Senior Citizen, Employment
  name: { en: "...", hi: "...", ta: "..." },
  description: { en: "...", hi: "...", ta: "..." },
  eligibility: { en: "...", hi: "...", ta: "..." },
  benefits: { en: "...", hi: "...", ta: "..." },
  link: "https://official.site" // official source if available
}
```

- For central schemes, set `state` to `All India`. They will appear for any selected state.
- Add more languages by extending `TRANSLATIONS` in `i18n.js` and adding keys as needed.

## Add a new language

1. In `i18n.js`, add a new language key to `TRANSLATIONS` and provide values.
2. Add an option in the `<select id="language-select">` in `index.html`.
3. Optionally add translations to the `name/description/eligibility/benefits` of each scheme in `data.js`.

## Deployment

### Vercel (Recommended)

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Deploy:**
   ```bash
   vercel
   ```

3. **Follow the prompts** to configure your project

### Alternative: GitHub Integration

1. Push your code to a GitHub repository
2. Connect the repository to Vercel
3. Vercel will automatically deploy on every push

### Environment Variables

No environment variables are required for basic functionality. The TTS API uses Google's gTTS service which works without API keys.

## Notes

- This is a demo dataset. Replace links and text with authoritative sources.
- No analytics, no cookies beyond the saved language preference in `localStorage`.
- TTS functionality requires internet connection for gTTS service.

# CEP PROJECT

## Optional: Text-to-Speech (Speak button)

You have three tiers of TTS:

1) Browser Web Speech API (default)
   - Works without any server or API key.
   - Quality/voices depend on the user's OS and browser.

2) Google Cloud Text-to-Speech (preferred if available)
   - Create a service account key and enable Text-to-Speech API.
   - Expose a lightweight proxy that signs requests and returns audio.
   - Configure the frontend:

```html
<!-- before app.js -->
<script>
  window.TTS_API_URL = 'http://localhost:5001'; // your proxy base URL
</script>
```

3) Python fallback using gTTS (no Google Cloud required)
   - Requires Python 3.
   - Install deps: `pip install flask gtts`
   - Run the server: `python tts_server.py`
   - Configure the frontend:

```html
<script>
  window.TTS_API_URL = 'http://localhost:5001';
</script>
```

## Optional: YouTube API for Tutorial button

- Add before `app.js` if you want direct newest-video fetching:

```html
<script>window.YT_API_KEY = 'YOUR_YOUTUBE_DATA_API_KEY';</script>
```

Without a key, the app opens a YouTube search sorted by upload date.