# Stroke Messenger

Build a native mobile app for iOS and Android. This is a UI-only prototype: no backend, no Lovable Cloud, no website. Follow the project Knowledge exactly.

In this step build ONLY:
1. Theme tokens (light and dark), type scale, spacing, radii, motion values.
2. English and Arabic setup with full RTL. If a direction change needs an app reload, show a confirm sheet and reload.
3. Reusable components with all states (default, pressed, disabled, loading, error): buttons (primary, secondary, quiet, destructive), text field, password field, search field, avatar with presence dot, list row, unread badge, bottom sheet, dialog, toast, switch row, segmented control, skeleton, empty state, error state with retry, offline banner.
4. The Stroke as one animated component with variants: tab, typing, connecting, waveform, reconnecting, static.
5. Tab navigation: Chats, Calls, Contacts, Settings.
6. A launch screen and a simple app icon made from the Stroke (placeholder).
7. A "Design gallery" screen under Settings showing every component, with theme and language toggles.

Don't build screens yet, i'll send the rest onwards

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ea03014a-b060-4ecb-a20c-6cc524bc30e5).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
