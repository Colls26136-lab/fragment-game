# FRAGMENT — Design System

## Palette

- Midnight: `#17182B`
- Electric Lime: `#C9F45D`
- Digital Purple: `#A998FA`
- Energy Orange: `#FF8159`
- Cyber Blue: `#73D9EE`
- Soft White: `#F5F3EB`

## Typography

- Headings: Space Grotesk
- Interface/body: Manrope
- Japanese: Noto Sans JP or a reliable system fallback

## Core components

- Full-width navigation
- Mission cards
- Fragment cards
- Primary lime action buttons
- Text links
- Accessible form fields
- Inline status/feedback regions

## Interaction rules

- Essential actions must remain immediately visible.
- Never rely on color alone for status.
- Respect `prefers-reduced-motion`.
- No animation may delay submissions or navigation.
- Touch targets should remain easy to use on mobile.
- Preserve page state and form values when changing interface language.

## Appearance

The navigation opens a native modal with radio choices and visual previews. The pre-render bootstrap in `public/appearance.js` reads `fragment.appearance`. An explicit dark or light preference wins over the device setting. System, an absent preference and an invalid value follow the device, including subsequent OS changes. If browser storage is unavailable, selection works in memory. There is no authenticated profile preference in the current app.

The bootstrap sets attributes on the document root and the browser theme color. CSS maps those attributes to text, backgrounds, action ink, accent text, borders, errors, clue surfaces and illustrations. In the neutral palette, dark green provides readable action text while lime fills primary buttons. A theme change leaves the gameplay DOM and request lifecycle intact. The language selector updates live clue text and form labels in place.

The dark hero uses a fractured resin-and-paper cube against plum. The neutral hero uses pale wood and frosted resin with directional daylight. CSS requests the active composition. Each of the six mission IDs owns a small vector cover that stays consistent during filtering. The before-and-after screens are in [the verification gallery](./docs/verification/).

### Artwork provenance

The built-in image generator produced the two JPEGs in `public/art/`. The dark brief called for a fractured floating cube in ivory paper, lavender resin, translucent sea glass and chartreuse over plum with etched construction marks and no lettering. The light brief called for a hovering incomplete cube in maple, frosted mint, pale lavender resin and chartreuse on warm ivory with afternoon sunlight and no lettering. Both were resized to a maximum dimension of 960 pixels. The six SVG mission covers were drawn as local vector assets.

### Workshop reference journey

The featured mission uses a single scene token for the cover, welcome art and briefing. Dark uses aged brass, teal-black enamel and tungsten sidelighting. Light uses celadon, birch and daylight. The bench, wheel and action colors remain semantic tokens. The wheel controls and direct-entry field edit the same value. The result receives focus and exposes the reasoning before optional evidence review. The reveal animation completes in 300 ms and is disabled for reduced motion.

The built-in image generator produced `public/art/workshop-dark.jpg` and `public/art/workshop-light.jpg`. Both briefs specified a tabletop mechanical lockbox with three unlabeled wheels, a small amber geometric character, a paper blueprint and no lettering. The scene treatments above distinguish the two prompts. Both JPEGs have a maximum dimension of 1000 pixels. The revealed Hex character is a local vector in `public/art/hex.svg`.
