# FRAGMENT — Localization

## Supported locales

- `en`: English, default and fallback
- `fr`: Français
- `ja`: 日本語

## Architecture

Resources are centralized in `src/i18n/locales/{locale}.json` and loaded through `src/i18n/index.js`.

The browser language is detected on first use. The preference is stored locally under `fragment.locale`. Authenticated profile persistence will be added with Supabase.

The HTML `lang` attribute is updated dynamically. Missing locale keys fall back to English rather than displaying raw keys.

## API errors

The backend returns stable machine-readable codes. The frontend maps these codes to localized messages.

## Mission translations

Mission content must use language-independent IDs and locale-specific display fields. Answer validation must use canonical values or reviewed aliases, never translated display strings.

The six built-in missions now provide English, French and Japanese titles, descriptions, prompts and clues. The translations are implementation-ready but should receive final native-speaker review before launch.

## Japanese requirements

Japanese text uses Noto Sans JP with a system fallback. Forms prevent submission while an IME is composing. Layouts must accommodate wrapping and varying text lengths.

Guest Solo requests all three authorized translations of the selected puzzle on entry. Changing language updates the open prompt, clues, bookmarks, itinerary and feedback without a second API call. English alphabet puzzles retain their original letter positions. The language and museum puzzles also accept French and Japanese answers. Solved responses include localized explanations. Native IME and linguistic review remain pending.
