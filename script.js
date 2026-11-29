
// Replace this demo data with the historical-data API later.
const demoData = {
    morning: {
        light: 1,
        moisture: 2,
        vibration: 1
    },

    afternoon: {
        light: 3,
        moisture: 1,
        vibration: 2
    },

    evening: {
        light: 2,
        moisture: 3,
        vibration: 3
    }
};

const sensorNames = {
    light: "Photoresistor",
    moisture: "Soil Moisture",
    vibration: "Gas / Vibration"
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
    const group = getGroup();

    const audioPath =
        `audio/${selectedSensor}_${group}`;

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



createSoundWave();
updateSelection();
