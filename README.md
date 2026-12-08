# Plant Music

**CSC 353 | Smith College | Botanic Garden**

## Overview

## Features

## CRON JOB SCRIPT
`0 6,12,18 * * * /usr/bin/timeout 3h /usr/bin/python3 /path/to/test_collect.py`
**Note:** we need to download `test_collect.py` to Raspberry Pi otherwise it won't work!!!
If we want to collect data in 2 consecutive days, set CRON job as `0 6,12,18 9,10 12 * /usr/bin/timeout 3h /usr/bin/python3 /path/to/test_collect.py`, indicating it will collect data on 12/9,12/10 starting at 6am, 12pm, 6pm for 3 hours per interval.

## Sensor Channels

| Channel | Sensor | Environmental Information |
|---|---|---|
| 01 | Photoresistor | Light intensity |
| 02 | Soil Moisture | Soil moisture conditions |
| 03 | Gas | Environmental activity |

## Time Periods


| Period | Time |
|---|---|
| Morning | 06:00–12:00 |
| Afternoon | 12:00–18:00 |
| Evening | 18:00–00:00 |

## Audio Mapping

Each sensor has three groups representing different environmental conditions. Each group is associated with a corresponding audio file.

| Sensor | Group 1 | Group 2 | Group 3 |
|---|---|---|---|
| Light | light_lvl1.mp3 | light_lvl2.mp3 | light_lvl3.mp3 |
| Soil Moisture | moisture_lvl1.mp3 | moisture_lvl2.mp3 | moisture_lvl3.mp3 |
| Gas | gas_1.mp3 | gas_2.mp3 | gas_3.mp3 |

Both MP3 and WAV formats are supported.
