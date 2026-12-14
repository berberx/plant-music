window.radioConfig = {
    plotBounds: {
        left: 0.16022727,
        right: 0.86477273,
        top: 0.12,
        bottom: 0.89
    },
    sensors: {
        light: {
            name: "Photoresistor",
            color: "#e8c478",
            column: "light_value",
            thresholds: [85, 170],
            descriptions: ["Very dark", "Moderate light", "Very bright"]
        },
        moisture: {
            name: "Soil Moisture",
            color: "#84c5df",
            column: "moisture_level",
            thresholds: [125, 190],
            descriptions: [
                "Very dry soil",
                "Moderately moist soil",
                "Very moist soil"
            ]
        },
        gas: {
            name: "Gas",
            color: "#b7d59a",
            column: "gas_value",
            thresholds: [85, 170],
            descriptions: ["Sound level 1", "Sound level 2", "Sound level 3"]
        }
    },
    periods: {
        morning: {
            name: "Morning",
            recording: {
                date: "2026-12-12",
                csv: "data/morning_data.csv"
            }
        },
        afternoon: {
            name: "Afternoon",
            recording: {
                date: "2026-12-12",
                csv: "data/2026-12-12_afternoon.csv"
            }
        },
        evening: {
            name: "Evening",
            recording: {
                date: "2026-12-12",
                csv: "data/2026-12-12_evening.csv"
            }
        }
    }
};
