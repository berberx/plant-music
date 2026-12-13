"use strict";

const config = window.radioConfig;
const sensors = Object.keys(config.sensors);
const elements = Object.fromEntries(
    [
        "seek",
        "clock",
        "elapsed",
        "plantStatus",
        "play",
        "volume",
        "status",
        "mode",
        "channelName",
        "period",
        "description",
        "sessionNote",
        "channelsTitle",
        "graphs",
        "graphNote"
    ].map((id) => [id, document.getElementById(id)])
);
const dataCache = new Map();

let view = "individual";
let period = "morning";
let sensor = "light";
const layers = new Set(sensors);
let samples = [];
let tracks = [];
let position = 0;
let duration = 0;
let playing = false;
let dragging = false;
let selectionVersion = 0;
let playbackVersion = 0;
let dataRequest;

function activeSensors() {
    return view === "overlay"
        ? sensors.filter((key) => layers.has(key))
        : [sensor];
}

function formatDuration(seconds) {
    const wholeSeconds = Math.floor(seconds);
    return (
        Math.floor(wholeSeconds / 60) +
        ":" +
        String(wholeSeconds % 60).padStart(2, "0")
    );
}

function sampleIndex() {
    if (!samples.length || !duration) {
        return 0;
    }

    return Math.min(
        samples.length - 1,
        Math.floor((position / duration) * samples.length + 1e-8)
    );
}

function timeLabel(timestamp) {
    return timestamp.slice(11, 16);
}

function soundLevel(key, value) {
    const [low, high] = config.sensors[key].thresholds;
    return value < low ? 3 : value < high ? 2 : 1;
}

function render() {
    const index = sampleIndex();
    const sample = samples[index];
    // Move between sample points; the final point holds for the last audio clip.
    const cursor =
        samples.length > 1 && duration
            ? Math.min(
                  1,
                  ((position / duration) * samples.length) /
                      (samples.length - 1)
              )
            : 0;

    elements.seek.max = duration;
    elements.seek.value = position;
    elements.seek.disabled = !sample;
    elements.play.disabled = !sample || !tracks.length;
    elements.clock.textContent = sample ? timeLabel(sample.timestamp) : "—";
    elements.elapsed.textContent =
        formatDuration(position) + " / " + formatDuration(duration);
    elements.play.setAttribute("aria-label", playing ? "Pause" : "Play");
    elements.play.setAttribute("aria-pressed", String(playing));

    document.querySelectorAll(".graph-cursor").forEach((line) => {
        line.style.left = cursor * 100 + "%";
    });

    elements.seek.setAttribute(
        "aria-valuetext",
        sample
            ? timeLabel(sample.timestamp) +
                  ", sample " +
                  (index + 1) +
                  " of " +
                  samples.length +
                  ", audio " +
                  formatDuration(position)
            : "No recording available"
    );

    elements.plantStatus.replaceChildren();

    if (sample) {
        activeSensors().forEach((key) => {
            const spec = config.sensors[key];
            const value = sample[key];
            const level = soundLevel(key, value);
            const row = document.createElement("p");
            row.dataset.sensor = key;
            row.textContent =
                spec.name +
                ": " +
                spec.descriptions[level - 1] +
                " · reading " +
                value +
                " · level " +
                level;
            elements.plantStatus.append(row);
        });
    }
}

function pause() {
    playbackVersion += 1;
    playing = false;
    tracks.forEach((audio) => audio.pause());
    render();
}

function finishPlayback() {
    pause();
    position = duration;
    render();
    elements.status.textContent =
        "Soundscape finished. Press play to listen again.";
}

function seek(seconds) {
    position = Math.max(0, Math.min(duration, seconds));

    tracks.forEach((audio) => {
        if (audio.readyState >= 1 && Number.isFinite(audio.duration)) {
            audio.currentTime = Math.min(position, audio.duration);
        }
    });

    render();
}

function updateVolume() {
    tracks.forEach((audio) => {
        audio.volume = Number(elements.volume.value) / tracks.length;
    });
}

function releaseTracks() {
    tracks.forEach((audio) => {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
    });
    tracks = [];
}

function parseData(csv) {
    const lines = csv.trim().split(/\r?\n/);
    const headers = lines
        .shift()
        .split(",")
        .map((value) => value.trim());
    const required = [
        "timestamp",
        ...sensors.map((key) => config.sensors[key].column)
    ];

    if (
        !required.every((column) => headers.includes(column)) ||
        !lines.length
    ) {
        throw new Error("Missing sensor data columns or samples.");
    }

    const rows = lines
        .filter((line) => line.trim())
        .map((line) => {
            const values = line.split(",").map((value) => value.trim());
            const timestamp = values[headers.indexOf("timestamp")];
            const row = { timestamp };

            if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(timestamp)) {
                throw new Error("Invalid recording timestamp.");
            }

            sensors.forEach((key) => {
                const raw = values[headers.indexOf(config.sensors[key].column)];
                const value = Number(raw);

                if (
                    !raw ||
                    !Number.isFinite(value) ||
                    value < 0 ||
                    value > 255
                ) {
                    throw new Error("Invalid sensor reading.");
                }

                row[key] = value;
            });

            return row;
        });

    if (
        rows.some(
            (row, index) =>
                index > 0 && row.timestamp <= rows[index - 1].timestamp
        )
    ) {
        throw new Error("Recording timestamps must be in order.");
    }

    return rows;
}

function renderSelection() {
    document.querySelectorAll("[data-view]").forEach((button) => {
        button.setAttribute(
            "aria-pressed",
            String(button.dataset.view === view)
        );
    });

    document.querySelectorAll("button[data-sensor]").forEach((button) => {
        const key = button.dataset.sensor;
        const selected = activeSensors().includes(key);
        button.setAttribute("aria-pressed", String(selected));
        button.disabled = view === "overlay" && selected && layers.size === 1;
    });

    elements.mode.textContent = view === "overlay" ? "LAYERED" : "INDIVIDUAL";
    elements.channelName.textContent = activeSensors()
        .map((key) => config.sensors[key].name)
        .join(" + ");
    elements.channelsTitle.textContent =
        view === "overlay" ? "Choose channels to layer" : "Tune into a channel";
    elements.description.textContent =
        view === "overlay"
            ? "Choose which channels to hear. Compare all three sensor readings in one graph."
            : "Listen to one channel. Choose Layer Channels to combine sounds.";
}

function graphSeek(event, plot) {
    const bounds = plot.getBoundingClientRect();
    const fraction = Math.max(
        0,
        Math.min(1, (event.clientX - bounds.left) / bounds.width)
    );
    seek((fraction * (samples.length - 1) * duration) / samples.length);
}

function createGraph(key, recording) {
    const combined = key === "all";
    const name = combined ? "All Sensor Readings" : config.sensors[key].name;
    const figure = document.createElement("figure");
    const caption = document.createElement("figcaption");
    const graph = document.createElement("div");
    const image = document.createElement("img");
    const plot = document.createElement("div");
    const cursor = document.createElement("div");
    const bounds = config.plotBounds;
    const base = "graphs/" + recording.date + "_" + period + "_" + key;

    figure.className = "sensor-graph";
    figure.dataset.sensor = key;
    caption.textContent = name;

    if (combined) {
        const legend = document.createElement("div");
        legend.className = "graph-legend";
        sensors.forEach((key) => {
            const label = document.createElement("span");
            label.textContent = config.sensors[key].name;
            label.style.setProperty("--line-color", config.sensors[key].color);
            legend.append(label);
        });
        caption.append(legend);
    }

    graph.className = "graph";
    image.alt =
        name +
        " readings from " +
        timeLabel(samples[0].timestamp) +
        " to " +
        timeLabel(samples.at(-1).timestamp) +
        " on " +
        recording.date;
    image.draggable = false;
    image.src = base + ".svg";
    image.addEventListener("error", () => {
        if (image.getAttribute("src") === base + ".svg") {
            image.src = base + ".png";
        } else {
            const message = document.createElement("p");
            message.className = "graph-unavailable";
            message.textContent =
                "Graph unavailable. Use the recording time slider to explore.";
            graph.replaceChildren(message);
        }
    });

    plot.className = "graph-plot";
    plot.setAttribute("aria-hidden", "true");
    Object.assign(plot.style, {
        left: bounds.left * 100 + "%",
        right: (1 - bounds.right) * 100 + "%",
        top: bounds.top * 100 + "%",
        bottom: (1 - bounds.bottom) * 100 + "%"
    });

    cursor.className = "graph-cursor";
    plot.append(cursor);
    plot.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) {
            return;
        }

        dragging = true;
        plot.setPointerCapture(event.pointerId);
        graphSeek(event, plot);
    });
    plot.addEventListener("pointermove", (event) => {
        if (dragging && plot.hasPointerCapture(event.pointerId)) {
            graphSeek(event, plot);
        }
    });

    function finishDrag(event) {
        dragging = false;

        if (plot.hasPointerCapture(event.pointerId)) {
            plot.releasePointerCapture(event.pointerId);
        }
    }

    plot.addEventListener("pointerup", finishDrag);
    plot.addEventListener("pointercancel", finishDrag);
    plot.addEventListener("lostpointercapture", () => {
        dragging = false;
    });

    graph.append(image, plot);
    figure.append(caption, graph);
    return figure;
}

function loadTracks(recording, id) {
    tracks = activeSensors().map((key) => {
        const audio = new Audio(
            "output/" + recording.date + "_" + period + "_" + key + "_lv.mp3"
        );
        audio.preload = "metadata";
        audio.addEventListener("loadedmetadata", () => {
            if (id !== selectionVersion || !Number.isFinite(audio.duration)) {
                return;
            }

            // Use the actual MP3 duration to align all samples, including the final clip.
            const knownDurations = tracks
                .map((track) => track.duration)
                .filter(Number.isFinite);
            const fraction = duration ? position / duration : 0;
            duration = Math.min(...knownDurations);
            seek(fraction * duration);
        });
        audio.addEventListener("error", () => {
            if (id === selectionVersion) {
                pause();
                elements.status.textContent =
                    "This channel's audio could not be loaded. Try another channel or reload the page.";
            }
        });
        audio.addEventListener("ended", () => {
            if (id === selectionVersion && audio === tracks[0] && audio.ended) {
                finishPlayback();
            }
        });
        return audio;
    });

    updateVolume();
}

async function select(resetPosition) {
    const id = ++selectionVersion;
    const recording = config.periods[period].recording;
    const previousDuration = duration;
    pause();
    releaseTracks();
    dataRequest?.abort();
    dataRequest = new AbortController();
    dragging = false;
    samples = [];
    elements.graphs.replaceChildren();
    renderSelection();

    if (resetPosition) {
        position = 0;
        duration = 0;
    }

    render();
    elements.status.textContent = "Loading recording…";

    try {
        let rows = dataCache.get(recording.csv);

        if (!rows) {
            const response = await fetch(recording.csv, {
                signal: dataRequest.signal
            });

            if (!response.ok) {
                throw new Error("Recording data unavailable.");
            }

            rows = parseData(await response.text());

            if (id !== selectionVersion) {
                return;
            }

            dataCache.set(recording.csv, rows);
        }

        if (id !== selectionVersion) {
            return;
        }

        samples = rows;
        duration =
            resetPosition || !previousDuration
                ? samples.length * config.clipSeconds
                : previousDuration;
        position = Math.min(position, duration);

        const range =
            timeLabel(samples[0].timestamp) +
            "–" +
            timeLabel(samples.at(-1).timestamp);
        const date = new Intl.DateTimeFormat("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC"
        }).format(new Date(recording.date + "T12:00:00Z"));

        document.getElementById(period + "Range").textContent = range;
        elements.period.textContent =
            date + " / " + config.periods[period].name + " · " + range;
        elements.sessionNote.textContent =
            samples.length +
            " readings, collected every 15 minutes across a three-hour session.";
        elements.graphNote.textContent =
            "Drag a graph or the recording time slider to explore the same moment in the soundscape.";
        elements.graphs.replaceChildren(
            createGraph(view === "overlay" ? "all" : sensor, recording)
        );
        loadTracks(recording, id);
        elements.status.textContent = "Press play to listen.";
        render();
    } catch (error) {
        if (id !== selectionVersion || error.name === "AbortError") {
            return;
        }

        samples = [];
        position = 0;
        duration = 0;
        document.getElementById(period + "Range").textContent =
            "Recording unavailable";
        elements.period.textContent = "Recording unavailable";
        elements.sessionNote.textContent = "";
        elements.graphNote.textContent = "Sensor data could not be loaded.";
        elements.status.textContent =
            "The recording could not be loaded. Reload the page to try again.";
        render();
    }
}

async function play() {
    if (playing) {
        pause();
        elements.status.textContent = "Paused. Press play to continue.";
        return;
    }

    if (!tracks.length) {
        return;
    }

    if (position >= duration) {
        seek(0);
    }

    const id = ++playbackVersion;
    playing = true;
    elements.status.textContent = "Starting soundscape…";
    render();

    try {
        await Promise.all(tracks.map((audio) => audio.play()));

        if (id === playbackVersion) {
            elements.status.textContent = "Playing soundscape.";
        }
    } catch (error) {
        if (id === playbackVersion) {
            pause();
            elements.status.textContent =
                "Playback could not start. Press play to try again.";
        }
    }
}

document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
        if (view !== button.dataset.view) {
            view = button.dataset.view;
            select(false);
        }
    });
});

document.querySelectorAll("[data-period]").forEach((button) => {
    const key = button.dataset.period;
    button.disabled = !config.periods[key].recording;

    button.addEventListener("click", () => {
        if (period !== key) {
            period = key;
            document.querySelectorAll("[data-period]").forEach((option) => {
                option.setAttribute("aria-pressed", String(option === button));
            });
            select(true);
        }
    });
});

document.querySelectorAll("button[data-sensor]").forEach((button) => {
    button.addEventListener("click", () => {
        const key = button.dataset.sensor;

        if (view === "overlay") {
            if (layers.has(key)) {
                if (layers.size === 1) {
                    return;
                }
                layers.delete(key);
            } else {
                layers.add(key);
            }
        } else if (sensor !== key) {
            sensor = key;
        } else {
            return;
        }

        select(false);
    });
});

elements.play.addEventListener("click", play);
elements.volume.addEventListener("input", updateVolume);
elements.seek.addEventListener("input", (event) =>
    seek(Number(event.target.value))
);
window.addEventListener("pagehide", pause);

setInterval(() => {
    if (!playing || dragging || !tracks.length) {
        return;
    }

    const primary = tracks[0];

    if (primary.paused || primary.readyState < 2) {
        return;
    }

    position = Math.min(primary.currentTime, duration);

    if (position >= duration) {
        finishPlayback();
        return;
    }

    tracks.slice(1).forEach((audio) => {
        if (
            audio.readyState >= 2 &&
            Math.abs(audio.currentTime - position) > 0.15
        ) {
            audio.currentTime = position;
        }
    });

    render();
}, 100);

select(true);
