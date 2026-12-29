# NOVA by Odd Co.

NOVA is an experimental, mobile-friendly browser workspace with an AI chat panel.

## Website

GitHub Pages: https://gogosqeeze515.github.io/Jarvis-Assistant/

## Current architecture

- `index.html`: browser-style interface and client-side features.
- `manifest.webmanifest`: install metadata for supported browsers.
- `nova-icon.svg`: NOVA app icon.
- `sw.js`: caches the app shell for a basic offline launch; live websites and AI still require a connection.
- `worker.js`: separate Cloudflare Worker API gateway for text chat.
- `AI-SETUP.md`: backend deployment and secret configuration notes.

## Important limitations

This is a web app, not a replacement for Safari's native browser engine. Some sites block iframe previews; use the page's **Open in browser** action for those sites. Browser capabilities such as speech recognition depend on the device and browser.

AI provider routing is implemented in the Worker, but a provider is usable only after the Worker is deployed and its corresponding server-side credentials are configured. The website does not contain provider API keys.

## iPhone installation

Open the published website in Safari, tap **Share**, choose **Add to Home Screen**, review the name and choose **Add**. On supported iOS versions, enable **Open as Web App** if that option appears.

A parent or guardian should manage any provider accounts, credentials, deployment permissions, and billing.
