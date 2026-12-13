# Plant Music

**CSC 353 | Smith College | Botanic Garden**

Botanic Radio is a plant controlled soundscape. Light, soil moisture, and gas sensor readings select composed sound clips, letting visitors listen to changes around a plant.

## Website

Serve this directory over HTTP, then open `index.html`:

```sh
npm ci
npm start
```

The site opens with **Individual Channels**, showing the selected sensor's graph. **Layer Channels** lets listeners combine any selection of sounds while comparing all three sensor readings in one combined graph with a color legend. All audio, the graph cursor, and the recording clock share one playback position. The About page is empty pending the team's text.

Morning currently uses the December 12, 2026 recording: 13 readings from **09:10:50 to 12:10:50**, spaced 15 minutes apart. Afternoon and evening remain unavailable until their recordings are configured. Dates and time ranges describe the actual data, rather than assuming yesterday's date.

## Recordings and graphs

`config.js` defines the available recordings, CSV columns, sensor thresholds, and graph boundaries. To add a recording, place its CSV under `data/` and set the corresponding period's `recording` entry to its date and CSV path.

The player uses these paths:

| Asset            | Filename                                                  |
| ---------------- | --------------------------------------------------------- |
| Sensor data      | `data/morning_data.csv` for the current morning recording |
| Stitched audio   | `output/{date}_{period}_{sensor}_lv.mp3`                  |
| Individual graph | `graphs/{date}_{period}_{sensor}.svg`                     |
| Combined graph   | `graphs/{date}_{period}_all.svg`                          |
| Graph fallback   | `graphs/{date}_{period}_{sensor}.png`                     |

Here `sensor` is `light`, `moisture`, or `gas`. For example, the light recording is `output/2026-12-12_morning_light_lv.mp3`. The combined graph uses Tanya's SVG, with the matching `_all.png` as a fallback. Original audio, graphs, and Python scripts are preserved.

The CSV must contain `timestamp`, `moisture_level`, `light_value`, and `gas_value`. Readings appear in chronological order and correspond to consecutive audio clips.

## Audio mapping

These source clips live in the repository root and are used by `program.py` to produce the stitched recordings:

| Sensor        | Level 1             | Level 2             | Level 3             |
| ------------- | ------------------- | ------------------- | ------------------- |
| Light         | `light_lvl1.mp3`    | `light_lvl2.mp3`    | `light_lvl3.mp3`    |
| Soil Moisture | `moisture_lvl1.mp3` | `moisture_lvl2.mp3` | `moisture_lvl3.mp3` |
| Gas           | `gas_lvl1.mp3`      | `gas_lvl2.mp3`      | `gas_lvl3.mp3`      |

The website's thresholds match `program.py`: light and gas use boundaries 85 and 170; moisture uses 125 and 190. Values below the lower boundary select level 3, values below the upper boundary select level 2, and remaining values select level 1. Gas labels describe the sound level without inferring a gas concentration.

Each sample selects one approximately 30-second clip. The player uses the loaded MP3 duration, rather than assuming an exact 30 seconds: the current 13-clip tracks are approximately **6:34**. The graph cursor moves continuously between sample points during playback and when dragging either the graph or the recording time slider. The clock and sensor readings update when the next sample's clip starts. Clicking a point starts its corresponding clip; the final point remains selected throughout the final clip.

The current graph bounds follow the first and last data points in Tanya's SVGs. If new graphs use different margins, update `plotBounds` in `config.js`.

## Code format

HTML, CSS, JavaScript, and configuration files use four spaces and LF line endings. Prettier checks the website files; Python collection and generation scripts keep their existing content.

```sh
npm ci
npm run format
npm run check
```

The website has no runtime dependencies or build step. Node.js is only needed for development commands. The preview server supports HTTP range requests so audio can seek before a full track has downloaded.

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
