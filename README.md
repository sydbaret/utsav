# Utsav

[![Build, test and deploy Utsav](https://github.com/sydbaret/utsav/actions/workflows/pages.yml/badge.svg)](https://github.com/sydbaret/utsav/actions/workflows/pages.yml)

**[Try all 16 switches](https://sydbaret.github.io/utsav/)** · [Download the offline kit](https://github.com/sydbaret/utsav/releases/download/v1.0.0/Utsav-Kit.zip) · [Check your device](https://sydbaret.github.io/utsav/Device-Check.html)

Tap the Durga Puja switch to hear the dhak, then drag the Diwali switch to light the ghats. Each festival pairs two illustrated scenes with its own recorded sounds.

[![Durga Puja in light mode](previews/durga-puja.png)](https://sydbaret.github.io/utsav/)
[![Diwali in dark mode](previews/diwali.png)](https://sydbaret.github.io/utsav/)

## Try a switch

Tap or drag the thumb, or select **Light** or **Dark**. **Play story** slows the transition from 420 ms to 2.4 seconds. Choose **Reverse** or grab the thumb to move back. The instrument button mutes the sound. Audio starts after interaction.

Use **View all** to choose a festival. When a switch has focus, use Space or Enter to toggle, or the arrow keys to select a mode. Outside the switch, the arrows browse festivals. The gallery respects reduced motion.

## Open an individual switch

[Durga Puja](https://sydbaret.github.io/utsav/standalone/durga-puja.html) · [Dussehra](https://sydbaret.github.io/utsav/standalone/dussehra.html) · [Diwali](https://sydbaret.github.io/utsav/standalone/diwali.html) · [Holi](https://sydbaret.github.io/utsav/standalone/holi.html)

[Navratri](https://sydbaret.github.io/utsav/standalone/navratri.html) · [Kali Puja](https://sydbaret.github.io/utsav/standalone/kali-puja.html) · [Mysuru Dasara](https://sydbaret.github.io/utsav/standalone/mysuru-dasara.html) · [Janmashtami](https://sydbaret.github.io/utsav/standalone/janmashtami.html)

[Dhanu Jatra](https://sydbaret.github.io/utsav/standalone/dhanu-jatra.html) · [Naraka Chaturdashi](https://sydbaret.github.io/utsav/standalone/naraka-chaturdashi.html) · [Skanda Sashti](https://sydbaret.github.io/utsav/standalone/skanda-sashti.html) · [Narasimha Jayanti](https://sydbaret.github.io/utsav/standalone/narasimha-jayanti.html)

[Tripurari Purnima](https://sydbaret.github.io/utsav/standalone/tripurari-purnima.html) · [Padayani](https://sydbaret.github.io/utsav/standalone/padayani.html) · [Hemis](https://sydbaret.github.io/utsav/standalone/hemis.html) · [Kagyed](https://sydbaret.github.io/utsav/standalone/kagyed.html)

## Use one switch

Choose **Download** in the gallery for an independent HTML file, a JavaScript web component, a transparent PNG of the selected mode, or the entire offline gallery. **Embed** provides a snippet for the selected festival.

Place the downloaded script beside your page and include the element where the switch should appear.

```html
<script src="./durga-puja.js" defer></script>
<utsav-switch festival="durga-puja" mode="dark"
  style="display:block;width:min(100%,420px)"></utsav-switch>
<script>
  document.querySelector('utsav-switch').addEventListener('change', event => {
    document.documentElement.dataset.theme = event.detail.mode
  })
</script>
```

Style the page with `[data-theme="light"]` and `[data-theme="dark"]`. Try the [live example](https://sydbaret.github.io/utsav/example.html) or open [example.html](example.html) after building. The gallery and all individual downloads contain their artwork and audio and run offline.

## Build and test

Use Node.js 22 or later. The build uses only Node’s standard library.

```sh
git clone https://github.com/sydbaret/utsav.git
cd utsav
npm run build
```

Open `Utsav.html` locally. The build also creates `standalone/`, `components/` and `Device-Check.html`. The [GitHub Actions workflow](.github/workflows/pages.yml) builds and tests pull requests. Each push to `main` publishes the tested gallery, device check, example, standalone pages and components to GitHub Pages. Only the deploy job can publish the site. The release kit is a separate snapshot.

The automated tests use a development-only canvas renderer. Run these commands from the repository root.

```sh
npm install
npm test
npm run test:motion
```

Tests cover all 16 festivals, both directions, dragging, reversal, keyboard controls, reduced motion, audio timing and exports. See [motion checks](Motion-checks.md) for the scope and limitations of the simulated inputs.

## Project files

| Path | Purpose |
| --- | --- |
| [src/switch.js](src/switch.js) | Canvas rendering, pointer gestures, keyboard controls and audio playback |
| [src/gallery.js](src/gallery.js) | Festival navigation, credits, embedding and offline downloads |
| [src/festivals.json](src/festivals.json) | Festival names, regions and scene captions |
| [src/art](src/art) | Illustrated WebP sheets for both modes |
| [src/samples](src/samples) | WAV excerpts and their source catalogue |
| [src/festival-audio.mjs](src/festival-audio.mjs) | Timing and mixing for each tap and story |
| [tests](tests) | Automated interaction, audio, export and motion tests |
| [Release kit](https://github.com/sydbaret/utsav/releases/tag/v1.0.0) | Ready-to-use HTML and JS, PNG pairs, video previews, source and guide |

## Recording credits

The 16 mixes use 57 excerpts from 21 recordings, including dhak, dholak, fireworks, bells, conch and bansuri. A quiet wash of water over pebbles follows each movement. The combinations illustrate the festivals using sounds recorded in several places.

See [recording credits and licenses](Audio-credits.md) for the authors, edits and source links. Keep the relevant credits when redistributing audio. Adapted audio and synchronized videos that include CC BY-SA material are offered under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Individual source recordings retain their listed terms.
