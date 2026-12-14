# Plant Music

**CSC 353 | Smith College | Botanic Garden**

Botanic Radio is a plant controlled soundscape. Light, soil moisture, and gas sensor readings select composed sound clips, letting visitors listen to changes around a plant.

## Website

Serve this directory over HTTP, then open `index.html`:

```sh
npm ci
npm start
```

The site opens with **Individual Channels**, showing the selected sensor's graph. **Layer Channels** lets listeners combine any selection of sounds while comparing all three sensor readings in one combined graph with a color legend. Drag any of the three timelines or the graph to seek all tracks together. Each track has a volume slider and a mute button. The channel buttons also toggle mute. Muted tracks stay synchronized, and changing one level leaves the others unchanged. Master volume scales the whole mix. Layer settings persist across periods in the current page and do not affect Individual Channels. The About page introduces the project, plant, and team, with the original project photos.

The player uses only December 12, 2026 recordings. Morning has 13 readings from **09:10:50 to 12:10:50**; afternoon and evening each have 16 readings, from **13:10:03 to 16:55:03** and **18:10:03 to 21:55:03**, respectively. Time ranges, counts, and sampling descriptions come from the configured CSVs. December 13 recordings are not connected, and there is no date selector.

## Recordings and graphs

`config.js` defines the available recordings, CSV columns, sensor thresholds, and graph boundaries. To add a recording, place its CSV under `data/` and set the corresponding period's `recording` entry to its date and CSV path.

The player uses these paths:

| Asset            | Filename                                 |
| ---------------- | ---------------------------------------- |
| Sensor data      | Configured CSV under `data/`             |
| Stitched audio   | `output/{date}_{period}_{sensor}_lv.mp3` |
| Individual graph | `graphs/{date}_{period}_{sensor}.svg`    |
| Combined graph   | `graphs/{date}_{period}_all.svg`         |
| Graph fallback   | `graphs/{date}_{period}_{sensor}.png`    |

Here `sensor` is `light`, `moisture`, or `gas`. For example, the light recording is `output/2026-12-12_morning_light_lv.mp3`. The combined graph uses Tanya's SVG, with the matching `_all.png` as a fallback. Original audio, graphs, and Python scripts are preserved.

Morning keeps `data/morning_data.csv`, matching its 13-point graphs and 13-clip audio. The newer `data/2026-12-12_morning.csv` includes 29 rows and does not match those existing assets. Afternoon and evening use `data/2026-12-12_afternoon.csv` and `data/2026-12-12_evening.csv`.

The CSV must contain `timestamp`, `moisture_level`, `light_value`, and `gas_value`. Readings appear in chronological order and correspond to consecutive audio clips.

## Audio mapping

These source clips live in the repository root and are used by `program.py` to produce the stitched recordings:

| Sensor        | Level 1             | Level 2             | Level 3             |
| ------------- | ------------------- | ------------------- | ------------------- |
| Light         | `light_lvl1.mp3`    | `light_lvl2.mp3`    | `light_lvl3.mp3`    |
| Soil Moisture | `moisture_lvl1.mp3` | `moisture_lvl2.mp3` | `moisture_lvl3.mp3` |
| Gas           | `gas_lvl1.mp3`      | `gas_lvl2.mp3`      | `gas_lvl3.mp3`      |

The website's thresholds match `program.py`: light and gas use boundaries 85 and 170; moisture uses 125 and 190. Values below the lower boundary select level 3, values below the upper boundary select level 2, and remaining values select level 1. Gas labels describe the sound level without inferring a gas concentration.

Each sample selects one composed clip. The player downloads the selected MP3s as local blobs before enabling playback. This keeps the entire timeline seekable on hosts that ignore HTTP byte ranges. The player reads the duration from the audio metadata and caches only tracks from the current period. During a drag, the clock and cursor follow the pointer. Releasing it seeks all selected tracks once and resumes playback if it was playing. Morning tracks are approximately **6:34**; afternoon and evening tracks are approximately **8:05**. Switching channels preserves relative playback position; switching periods starts from the first sample. The graph cursor moves continuously between sample points during playback and when dragging either the graph or the recording time slider. Playback uses animation frames, while status text updates only when the sampled reading or selected channels change. The clock and sensor readings update when the next sample's clip starts. Clicking a point starts its corresponding clip; the final point remains selected throughout the final clip.

The December 12 SVGs share a `460.8 × 345.6` viewBox, identical plot rectangles, and identical first/last sample x positions. Individual and combined charts use different vertical sensor scales; the player preserves them. The cursor bounds follow the first and last data points in Tanya's SVGs. If future graphs use different margins, update `plotBounds` in `config.js`.

About photos are `assets/IMG_3848.webp` and `assets/IMG_3850.webp`. They keep their original pixels and proportions, with two columns on desktop and one on mobile. The supplied plant name and project text are retained as provided.

## Code format

HTML, CSS, JavaScript, and configuration files use four spaces and LF line endings. Prettier checks the website files; Python collection and generation scripts keep their existing content.

```sh
npm ci
npm run format
npm run check
```

The website has no runtime dependencies or build step. Node.js is only needed for development commands.

## Data collection

The existing cron schedule starts a three-hour collection at 06:00, 12:00, and 18:00:

```cron
0 6,12,18 * * * /usr/bin/timeout 3h /usr/bin/python3 /path/to/test_collect.py
```

Download `test_collect.py` to the Raspberry Pi and replace the path before installing the job.

For collection on December 9 and 10 only:

```cron
0 6,12,18 9,10 12 * /usr/bin/timeout 3h /usr/bin/python3 /path/to/test_collect.py
```
