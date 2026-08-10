# Cut AI

A React Native (Expo) app for tracking calories and macros. Describe what you
ate in plain English, and Claude estimates the nutrition — no food database
lookups required.

## Features

- **Today**: a calorie ring plus protein/carbs/fat bars against your daily
  goals, and today's logged food.
- **Log food**: type a free-text description (e.g. "chicken burrito bowl from
  chipotle"), Claude returns a structured calorie/macro estimate with a
  confidence level and stated assumptions, which you can log or edit.
- **History**: past days grouped with per-day totals vs. goal.
- **Settings**: set your daily calorie/macro goals and your Anthropic API key.

## Setup

```bash
npm install
npx expo start
```

Open the app, go to **Settings**, and paste an Anthropic API key
(`console.anthropic.com`) to enable food logging.

## How it works

Meal descriptions are sent directly from the device to the Anthropic Messages
API (`claude-haiku-4-5`) using
[structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
to force a JSON response (items, calories, protein/carbs/fat grams,
confidence, assumptions). Everything — goals, entries, and the API key — is
stored locally on-device via `AsyncStorage`; there is no backend.

**Note:** storing an API key on-device and calling the Anthropic API directly
from the client is convenient for a personal-use app, but the key is
extractable from the device/app bundle. For a shipped, multi-user app, proxy
these requests through your own backend so the key never lives on-device.

## Tech

- Expo + expo-router (file-based navigation)
- TypeScript
- `@react-native-async-storage/async-storage` for persistence
- `react-native-svg` for the calorie progress ring
