
const $ = s => document.querySelector(s);
const config = window.radioConfig;

const names = {
    light: 'Photoresistor',
    moisture: 'Soil Moisture',
    gas: 'Gas'
};

const sensors = Object.keys(names);

const descriptions = {
    light: [
        'Very dark',
        'Moderate light',
        'Very bright'
    ],
    moisture: [
        'Very dry soil',
        'Moderately moist soil',
        'Very moist soil'
    ],
    gas: [
        'Low gas reading',
        'Moderate gas reading',
        'High gas reading'
    ]
};

let view = 'overview';
let period = 'morning';
let sensor = 'light';
let position = 0;
let tracks = [];
let playing = false;
let version = 0;
let dragging = false;
let graphVersion = 0;

const duration = 720;

const active = () => view === 'overview' ? sensors : [sensor];

const format = n =>
    `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;

function clock(t) {
    const m = ({
        morning: 360,
        afternoon: 720,
        evening: 1080
    }[period] + Math.floor(t / 30) * 15) % 1440;

    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

function render() {
    $('#seek').value = position;
    $('#cursor').style.left = `${Math.min(position / 690, 1) * 100}%`;

    $('#clock').textContent = clock(position);
    $('#elapsed').textContent = `${format(position)} / 12:00`;

    const i = Math.min(23, Math.floor(position / 30));

    $('#plantStatus').textContent = active().map(s => {
        const l = config.levels[period]?.[s]?.[i];

        return `${names[s]}: ${descriptions[s][l - 1] || 'Data unavailable'}`;
    }).join(' · ');

    $('#play').textContent = playing ? 'Ⅱ' : '▶';
    $('#play').setAttribute(
        'aria-label',
        playing ? 'Pause' : 'Play'
    );
}

function pause() {
    version++;
    playing = false;

    tracks.forEach(a => a.pause());

    render();
}

function seek(t) {
    position = Math.max(0, Math.min(duration, t));

    tracks.forEach(a => {
        if (a.readyState >= 1) {
            a.currentTime = Math.min(
                position,
                a.duration || duration
            );
        }
    });

    render();
}

function volume() {
    tracks.forEach(a => {
        a.volume = Number($('#volume').value) / tracks.length;
    });
}

function loadGraph() {
    const key = `${view === 'overview' ? 'overview' : sensor}_${period}`;
    const spec = config.graphs[key] || {};

    const b = {
        ...config.bounds,
        ...spec
    };

    const id = ++graphVersion;

    Object.assign($('#plot').style, {
        left: `${b.left * 100}%`,
        right: `${(1 - b.right) * 100}%`,
        top: `${b.top * 100}%`,
        bottom: `${(1 - b.bottom) * 100}%`
    });

    const img = $('#graphImage');

    const candidates = spec.file
        ? [spec.file]
        : [
            `graphs/${key}.png`,
            `graphs/${key}.svg`
        ];

    function attempt(i) {
        if (id !== graphVersion) {
            return;
        }

        img.onload = () => {
            if (id === graphVersion) {
                $('#graphNote').textContent =
                    i >= candidates.length
                        ? 'Illustrative graph only — replace with recorded data.'
                        : 'Drag or click the graph to seek.';
            }
        };

        img.onerror = () => {
            if (i < candidates.length) {
                attempt(i + 1);
            }
        };

        img.src = candidates[i] ||
            `graphs/demo_${view === 'overview' ? 'overview' : sensor}.svg`;
    }

    attempt(0);
}

function select(reset) {
    pause();

    tracks.forEach(a => {
        a.removeAttribute('src');
        a.load();
    });

    if (reset) {
        position = 0;
    }

    tracks = active().map(s => {
        const a = new Audio(`audio/${s}_${period}.mp3`);

        a.preload = 'metadata';

        a.addEventListener('loadedmetadata', () => {
            if (tracks.includes(a)) {
                a.currentTime = Math.min(position, a.duration);
            }
        });

        a.addEventListener('error', () => {
            if (tracks.includes(a) && playing) {
                pause();
                $('#status').textContent = 'Audio unavailable.';
            }
        });

        return a;
    });

    volume();

    $('#channels').hidden = view === 'overview';

    $('#mode').textContent = view.toUpperCase();

    $('#track').textContent =
        view === 'overview'
            ? 'Environmental Recordings'
            : names[sensor];

    $('#period').textContent =
        `Yesterday / ${period[0].toUpperCase() + period.slice(1)}`;

    $('#description').textContent =
        view === 'overview'
            ? 'Listen to all three environmental channels together.'
            : 'Listen to one environmental channel.';

    $('#status').textContent = 'Press play to listen.';

    loadGraph();
    render();
}

async function play() {
    if (playing) {
        pause();
        return;
    }

    if (position >= duration) {
        seek(0);
    }

    const id = ++version;

    playing = true;
    render();

    try {
        await Promise.all(tracks.map(a => a.play()));

        if (id !== version) {
            return;
        }

        $('#status').textContent = 'Playing recording.';

    } catch (e) {
        if (id === version) {
            pause();

            $('#status').textContent =
                'Audio unavailable or playback blocked. Check the audio files and try again.';
        }
    }
}

function bind(key, change) {
    document.querySelectorAll(`[data-${key}]`).forEach(b => {
        b.addEventListener('click', () => {
            document.querySelectorAll(`[data-${key}]`).forEach(x => {
                x.setAttribute('aria-pressed', String(x === b));
            });

            change(b.dataset[key]);
        });
    });
}

bind('view', v => {
    view = v;
    select(false);
});

bind('period', v => {
    period = v;
    select(true);
});

bind('sensor', v => {
    sensor = v;
    select(false);
});

$('#play').onclick = play;

$('#volume').oninput = volume;

$('#seek').oninput = e => {
    seek(Number(e.target.value));
};

const plot = $('#plot');

function graphSeek(e) {
    const r = plot.getBoundingClientRect();

    seek(
        Math.round(
            Math.max(
                0,
                Math.min(1, (e.clientX - r.left) / r.width)
            ) * 23
        ) * 30
    );
}

plot.onpointerdown = e => {
    dragging = true;

    plot.setPointerCapture(e.pointerId);

    graphSeek(e);
};

plot.onpointermove = e => {
    if (dragging) {
        graphSeek(e);
    }
};

plot.onpointerup = plot.onpointercancel = () => {
    dragging = false;
};

setInterval(() => {
    if (!playing || dragging || !tracks.length) {
        return;
    }

    const a = tracks[0];

    if (a.ended || a.currentTime >= duration) {
        pause();
        seek(duration);
        return;
    }

    if (a.paused || a.readyState < 2) {
        return;
    }

    position = a.currentTime;

    tracks.slice(1).forEach(b => {
        if (
            b.readyState >= 2 &&
            Math.abs(b.currentTime - position) > 0.15
        ) {
            b.currentTime = position;
        }
    });

    render();

}, 100);

select(true);
