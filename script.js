
const demoData = {
    morning: {
        light: [
            1, 1, 1, 1, 2, 2, 2, 2,
            2, 2, 3, 3, 3, 3, 3, 3,
            3, 3, 2, 3, 3, 3, 3, 3
        ],
        moisture: [
            3, 3, 3, 2, 2, 2, 2, 2,
            2, 2, 1, 1, 1, 1, 2, 2,
            2, 2, 1, 1, 1, 1, 1, 1
        ],
        gas: [
            1, 1, 2, 2, 3, 2, 1, 2,
            2, 3, 2, 1, 1, 2, 3, 3,
            2, 2, 1, 1, 2, 2, 3, 2
        ]
    },

    afternoon: {
        light: Array(24).fill(3),
        moisture: Array(24).fill(1),
        gas: Array(24).fill(2)
    },

    evening: {
        light: Array(24).fill(1),
        moisture: Array(24).fill(2),
        gas: Array(24).fill(1)
    }
};

const sensorNames = {
    light: "Photoresistor",
    moisture: "Soil Moisture",
    gas: "Gas"
};



let selectedPeriod = "morning";
let selectedSensor = "light";
let playbackVersion = 0;

const audioPlayer = document.querySelector("#audio");
const playButton = document.querySelector("#play");
const volumeSlider = document.querySelector("#volume");
const statusText = document.querySelector("#status");
const trackText = document.querySelector("#track");
const periodText = document.querySelector("#period");
const player = document.querySelector(".player");



function getGroup() {
    return demoData[selectedPeriod][selectedSensor];
}



function updateSelection() {
    playbackVersion++;

    // Stop the previous audio.
    audioPlayer.pause();
    audioPlayer.removeAttribute("src");
    audioPlayer.load();

    // Update the displayed sensor name.
    trackText.textContent = sensorNames[selectedSensor];

    // Capitalize the selected time period.
    const periodName =
        selectedPeriod.charAt(0).toUpperCase() +
        selectedPeriod.slice(1);

    periodText.textContent = "Yesterday / " + periodName;

    statusText.textContent = "Press play to listen.";
    
    plantDescription.textContent =
        "Press play to discover the plant's condition.";

    recordedTime.textContent = "";

    updatePlayer();
}



const periodButtons =
    document.querySelectorAll("[data-period]");

periodButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        periodButtons.forEach(function(item) {
            item.setAttribute("aria-pressed", "false");
        });

        button.setAttribute("aria-pressed", "true");

        selectedPeriod = button.dataset.period;

        updateSelection();
    });
});



const sensorButtons =
    document.querySelectorAll("[data-sensor]");

sensorButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        sensorButtons.forEach(function(item) {
            item.setAttribute("aria-pressed", "false");
        });

        button.setAttribute("aria-pressed", "true");

        selectedSensor = button.dataset.sensor;

        updateSelection();
    });
});



async function togglePlayback() {

    // Pause if audio is currently playing.
    if (!audioPlayer.paused) {
        audioPlayer.pause();
        return;
    }

    const currentVersion = ++playbackVersion;

    const audioPath =
        `audio/${selectedSensor}_${selectedPeriod}`;

    // Resume the current track if it is already loaded.
    if (audioPlayer.getAttribute("src")) {
        try {
            await audioPlayer.play();

            if (currentVersion === playbackVersion) {
                statusText.textContent = "Playing demo audio.";
            }

            return;

        } catch (error) {
            if (currentVersion !== playbackVersion) {
                return;
            }
        }
    }

    // Support both MP3 and WAV files.
    const extensions = ["mp3", "wav"];

    for (const extension of extensions) {

        if (currentVersion !== playbackVersion) {
            return;
        }

        audioPlayer.src = `${audioPath}.${extension}`;

        try {
            await audioPlayer.play();

            if (currentVersion === playbackVersion) {
                statusText.textContent = "Playing demo audio.";
            }

            return;

        } catch (error) {

            if (currentVersion !== playbackVersion) {
                return;
            }

            if (error.name === "NotAllowedError") {
                statusText.textContent =
                    "Playback blocked. Please press play again.";

                return;
            }
        }
    }

    statusText.textContent = "Audio file unavailable.";
}

playButton.addEventListener("click", togglePlayback);



function updatePlayer() {

    const isPlaying =
        !audioPlayer.paused && !audioPlayer.ended;

    player.classList.toggle("playing", isPlaying);

    if (isPlaying) {
        playButton.textContent = "Ⅱ";
        playButton.setAttribute("aria-label", "Pause");
    } else {
        playButton.textContent = "▶";
        playButton.setAttribute("aria-label", "Play");
    }
}

audioPlayer.addEventListener("play", updatePlayer);
audioPlayer.addEventListener("pause", updatePlayer);
audioPlayer.addEventListener("ended", updatePlayer);
audioPlayer.addEventListener("error", updatePlayer);


function updateVolume() {

    const min = Number(volumeSlider.min || 0);
    const max = Number(volumeSlider.max || 100);
    const value = Number(volumeSlider.value);

    // Convert the slider value to a number between 0 and 1.
    const volume = (value - min) / (max - min);

    audioPlayer.volume = Math.max(0, Math.min(1, volume));
}

// Set the initial volume to 70%.
const volumeMin = Number(volumeSlider.min || 0);
const volumeMax = Number(volumeSlider.max || 100);

volumeSlider.value =
    volumeMin + (volumeMax - volumeMin) * 0.7;

updateVolume();

volumeSlider.addEventListener("input", updateVolume);



function createSoundWave() {

    const wave = document.querySelector(".wave");

    for (let i = 0; i < 35; i++) {

        const bar = document.createElement("span");

        const height = 8 + Math.round(
            27 * Math.abs(
                Math.sin(i * 1.7) * Math.cos(i * 0.27)
            )
        );

        const delay = (i % 7) * -0.11;

        bar.style.setProperty("--h", `${height}px`);
        bar.style.setProperty("--d", `${delay}s`);

        wave.appendChild(bar);
    }
}


const seekAudio = document.getElementById("audio");
const progressBar = document.getElementById("progress");
const currentTimeLabel = document.getElementById("current-time");
const durationLabel = document.getElementById("duration");

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

// Load audio duration
seekAudio.addEventListener("loadedmetadata", () => {
    if (!Number.isFinite(seekAudio.duration)) return;

    progressBar.max = seekAudio.duration;
    progressBar.disabled = false;
    durationLabel.textContent = formatTime(seekAudio.duration);
});

// Update playback progress
seekAudio.addEventListener("timeupdate", () => {
    progressBar.value = seekAudio.currentTime;
    currentTimeLabel.textContent = formatTime(seekAudio.currentTime);
});

// Seek to the selected position
progressBar.addEventListener("input", () => {
    seekAudio.currentTime = Number(progressBar.value);
    currentTimeLabel.textContent = formatTime(seekAudio.currentTime);
});

// Reset when switching audio
seekAudio.addEventListener("emptied", () => {
    progressBar.value = 0;
    progressBar.max = 0;
    progressBar.disabled = true;
    currentTimeLabel.textContent = "0:00";
    durationLabel.textContent = "0:00";
});

const plantDescriptions = {
    light: {
        1: "The plant was in a very dark environment.",
        2: "The plant was receiving moderate light.",
        3: "The plant was receiving bright light."
    },

    moisture: {
        1: "The soil around the plant was very dry.",
        2: "The soil around the plant was moderately moist.",
        3: "The soil around the plant was very moist."
    },

    gas: {
        1: "The gas sensor recorded a low reading.",
        2: "The gas sensor recorded a moderate reading.",
        3: "The gas sensor recorded a high reading."
    }
};

const periodStart = {
    morning: 6,
    afternoon: 12,
    evening: 18
};

const plantDescription =
    document.querySelector("#plant-description");

const recordedTime =
    document.querySelector("#recorded-time");

function updatePlantStatus() {

    const segment = Math.min(
        23,
        Math.floor(audioPlayer.currentTime / 30)
    );

    const level =
        demoData[selectedPeriod][selectedSensor][segment];

    const description =
        plantDescriptions[selectedSensor][level];

    plantDescription.textContent = description;

    const totalMinutes =
        periodStart[selectedPeriod] * 60 + segment * 15;

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const time =
        `${String(hours).padStart(2, "0")}:` +
        `${String(minutes).padStart(2, "0")}`;

    recordedTime.textContent =
        `Recorded yesterday at ${time}`;
}

audioPlayer.addEventListener("playing", updatePlantStatus);
audioPlayer.addEventListener("timeupdate", updatePlantStatus);
audioPlayer.addEventListener("seeked", updatePlantStatus);


createSoundWave();
updateSelection();
