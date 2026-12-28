# J.A.R.V.I.S. Core

A mobile-first personal-assistant interface prototype.

## Current build

- Responsive iPhone and desktop layout
- Animated J.A. reactor interface
- Chat-style command console
- Speech capture where the browser supports the Web Speech API
- Browser speech output where supported
- Basic local commands and Google search hand-off
- Settings/about panels that explain current capabilities

## Important limitations

This is a front-end prototype, not a connected AI assistant yet. It does not currently include:
- An AI provider or model API connection
- Server-side memory or user accounts
- Subscription billing or entitlement checks
- Native iOS Action Button integration
- Device-wide spam filtering, antivirus, or ad blocking

Do not put API keys, passwords, or tokens in this repository or in browser JavaScript.

## Next engineering steps

1. Add a small server-side API endpoint that proxies requests to a chosen AI provider.
2. Store provider credentials in the hosting platform's encrypted environment variables.
3. Add request limits, error handling, and basic abuse protection.
4. Connect the chat console to that endpoint.
5. Add authentication and server-side plan entitlements before implementing subscriptions.
6. Build a native iOS Shortcut for Action Button launch; a web page alone cannot register as an iOS Action Button action.

## Preview

The prototype is served by the repository's index.html. Open the deployed site on iPhone and use Safari's Share menu → Add to Home Screen to install the web app shortcut.

## Development branch

Current work is on jarvis-core-build. The main branch has not been changed.
