# Utsav motion checks

All 16 festival switches passed the gesture assertions in each profile below. The test exercised the built gallery’s JavaScript with simulated DOM events and display clocks. It rendered the actual festival images on a 2D canvas and forced pixel readback after each timed update.

These measurements describe a local software render on the test host. They exclude browser layout, compositing, physical input, audio output latency and mobile hardware. They cannot guarantee a device frame rate.

| Input | Switch width in CSS pixels | Pixel ratio | Simulated refresh | Timed updates | P95 in ms | P99 in ms | Longest in ms | Over budget |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mouse | 716 | 1 | 60 Hz | 6,064 | 1.45 | 1.79 | 3.60 | 0 |
| Touch | 355 | 3 | 60 Hz | 6,896 | 3.12 | 4.33 | 15.82 | 0 |
| Touch | 360 | 2 | 120 Hz | 13,216 | 1.27 | 1.50 | 14.95 | 1 |

P95 and P99 are the 95th and 99th percentiles of the time spent applying an update and reading its pixels. The one-frame budget is 16.67 ms at 60 Hz and 8.33 ms at 120 Hz. Some individual samples took longer. Their origin could not be isolated from other host activity.

## Coverage

- Forward and reverse taps, quick repeated taps, drag release on either side and at the centre, short flicks, changes of direction during a drag, and grabbing a moving switch.
- Multiple pointer samples per display interval, ignored secondary contacts, lost capture, cancelled input, slight touch movement during a tap and no animation loop once settled.
- All 64 unique sounds checked for duration, signal level and continuity. The instrument labels and embedded audio match across the single-switch pages, device checker, gallery and components.
- For all 16 switches, the simulated audio controls were exercised during a slow continuous drag lasting over three seconds, a pause, a reversal, release, cancellation, mid-slide mute and a story reversal. Web Audio scheduling used a test double. The sound files were listened to separately. Playback stays at the recorded pitch even when drag speed changes.
- Audio timing in the 38.4-second comparison video was checked against all 32 directional tap buffers.
- Keyboard input, reduced motion, navigation between the 16 festivals, two-state exports and standalone page loading.
- All 16 MP4 previews decoded at 1280 × 720 and 60 fps. Each had continuous audio during the two 2.4-second story transitions, silence at rest and a return to the starting scene. The decoded audio matched the corresponding embedded sounds. Both transparent PNGs were decoded for every festival.

## In-browser check

**Device-Check.html** runs a shorter test on the current device. The 64 synthetic gestures cover a tap and a drag in both directions for all 16 switches. Its timing report measures the browser’s animation frame callbacks and includes the gallery UI. The check can run offline and transmits no data.
