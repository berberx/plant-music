import argparse
import numpy as np
import pandas as pd
from datetime import datetime
import matplotlib.dates as mdates
import matplotlib.pyplot as plt

def graph_moisture(values, time_x, output_header):
    fig, ax = plt.subplots()
    fig.patch.set_facecolor("#11271F")
    ax.set_facecolor("#11271F")

    ax.plot(time_x, values, color="#84C5DF")

    ax.xaxis.set_major_locator(mdates.HourLocator(interval=1))
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    ax.set_title("Soil Mositrue", color="#C4D3AC")
    ax.set_xlabel("Time", color="#C4D3AC")
    ax.set_ylabel("Mositure Level", color="#C4D3AC")
    ax.tick_params(axis="both", which="both", colors="#C4D3AC", labelcolor="#C4D3AC", length=0)

    for spine in ax.spines.values():
        spine.set_visible(False)

    ax.grid(axis="y", alpha=0.5, color="#C4D3AC")

    fig.savefig(f"graphs/{output_header}moisture.svg")
    # plt.show()
    # plt.close()

def graph_light(values, time_x, output_header):
    fig, ax = plt.subplots()
    fig.patch.set_facecolor("#11271F")
    ax.set_facecolor("#11271F")

    ax.plot(time_x, values, color="#E8C478")

    ax.xaxis.set_major_locator(mdates.HourLocator(interval=1))
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    ax.set_title("Light", color="#C4D3AC")
    ax.set_xlabel("Time", color="#C4D3AC")
    ax.set_ylabel("Light Value", color="#C4D3AC")
    ax.tick_params(axis="both", which="both", colors="#C4D3AC", labelcolor="#C4D3AC", length=0)

    for spine in ax.spines.values():
        spine.set_visible(False)

    ax.grid(axis="y", alpha=0.5, color="#C4D3AC")

    fig.savefig(f"graphs/{output_header}light.svg")
    # plt.show()
    # plt.close()

def graph_gas(values, time_x, output_header):
    fig, ax = plt.subplots()
    fig.patch.set_facecolor("#11271F")
    ax.set_facecolor("#11271F")

    ax.plot(time_x, values, color="#B7D59A")

    ax.xaxis.set_major_locator(mdates.HourLocator(interval=1))
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    ax.set_title("Gas", color="#C4D3AC")
    ax.set_xlabel("Time", color="#C4D3AC")
    ax.set_ylabel("Gas Value", color="#C4D3AC")
    ax.tick_params(axis="both", which="both", colors="#C4D3AC", labelcolor="#C4D3AC", length=0)

    for spine in ax.spines.values():
        spine.set_visible(False)

    ax.grid(axis="y", alpha=0.5, color="#C4D3AC")

    fig.savefig(f"graphs/{output_header}gas.svg")
    # plt.show()
    # plt.close()

def graph_all(moisture, light, gas, time_x, output_header):
    fig, ax = plt.subplots()
    fig.patch.set_facecolor("#11271F")
    ax.set_facecolor("#11271F")

    ax.plot(time_x, moisture, color="#84C5DF")
    ax.plot(time_x, light, color="#E8C478")
    ax.plot(time_x, gas, color="#B7D59A")

    ax.xaxis.set_major_locator(mdates.HourLocator(interval=1))
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    ax.set_title("Plant Controlled Soundscape", color="#C4D3AC")
    ax.set_xlabel("Time", color="#C4D3AC")
    # ax.set_ylabel("Gas Value", color="#C4D3AC")
    ax.tick_params(axis="both", which="both", colors="#C4D3AC", labelcolor="#C4D3AC", length=0)

    for spine in ax.spines.values():
        spine.set_visible(False)

    ax.grid(axis="y", alpha=0.5, color="#C4D3AC")

    fig.savefig(f"graphs/{output_header}all.svg")
    # plt.show()
    # plt.close()

def main():
    csv_ls = ["data/2026-12-12_afternoon.csv", "data/2026-12-12_evening.csv", "data/2026-12-13_morning.csv"]
    # csv_path = "data/morning_data.csv"
    for csv_path in csv_ls:
        data = pd.read_csv(csv_path)
        

        moisture_level = data["moisture_level"].to_numpy()
        light_value = data["light_value"].to_numpy()
        gas_value = data["gas_value"].to_numpy()

        # Process timestamps
        timestamp = data["timestamp"].to_numpy()
        time_x = [datetime.fromisoformat(ts) for ts in timestamp]

        # Create output header
        start_hr = int(timestamp[0][11:13])
        output_header = timestamp[0][0:10]

        if start_hr < 12:
            output_header += "_morning_"
        elif start_hr < 18:
            output_header += "_afternoon_"
        else:
            output_header += "_evening_"

        graph_moisture(moisture_level, time_x, output_header)
        graph_light(light_value, time_x, output_header)
        graph_gas(gas_value, time_x, output_header)
        graph_all(moisture_level, light_value, gas_value, time_x, output_header)

if __name__ == "__main__":
    main()