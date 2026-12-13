import argparse
import numpy as np
import pandas as pd
from pydub import AudioSegment
from pathlib import Path

moisture_mp3s = ["moisture_lvl1.mp3", "moisture_lvl2.mp3", "moisture_lvl3.mp3"]
light_mp3s = ["light_lvl1.mp3", "light_lvl2.mp3", "light_lvl3.mp3"]
gas_mp3s = ["gas_lvl1.mp3", "gas_lvl2.mp3", "gas_lvl3.mp3"]

def process_moisture_value(moisture_level, timestamp):
    """ 
    """
    output = AudioSegment.empty()
    for moisture in moisture_level:
        if moisture < 125:
            output += AudioSegment.from_mp3(moisture_mp3s[2])
        elif moisture < 190:
            output += AudioSegment.from_mp3(moisture_mp3s[1])
        else:
            output += AudioSegment.from_mp3(moisture_mp3s[0])
    
    start_hr = timestamp[0][11:13]
    output_header = timestamp[0][0:10]

    if int(start_hr) < 12:
        output_header += "_morning_"
    elif int(start_hr) < 18:
        output_header += "_afternoon_"
    else:
        output_header += "_evening_"
    
    output.export(f"output/{output_header}moisture_lv.mp3", format="mp3", bitrate="192k")

def process_light_value(light_value, timestamp):
    """
    """
    output = AudioSegment.empty()
    for light in light_value:
        if light < 85:
            output += AudioSegment.from_mp3(light_mp3s[2])
        elif light < 170:
            output += AudioSegment.from_mp3(light_mp3s[1])
        else:
            output += AudioSegment.from_mp3(light_mp3s[0])
    
    start_hr = timestamp[0][11:13]
    output_header = timestamp[0][0:10]

    if int(start_hr) < 12:
        output_header += "_morning_"
    elif int(start_hr) < 18:
        output_header += "_afternoon_"
    else:
        output_header += "_evening_"
    
    output.export(f"output/{output_header}light_lv.mp3", format="mp3", bitrate="192k")

def process_gas_value(gas_value, timestamp):
    """
    """
    output = AudioSegment.empty()
    for gas in gas_value:
        if gas < 85:
            output += AudioSegment.from_mp3(gas_mp3s[2])
        elif gas < 170:
            output += AudioSegment.from_mp3(gas_mp3s[1])
        else:
            output += AudioSegment.from_mp3(gas_mp3s[0])
    
    start_hr = int(timestamp[0][11:13])
    output_header = timestamp[0][0:10]

    if start_hr < 12:
        output_header += "_morning_"
    elif start_hr < 18:
        output_header += "_afternoon_"
    else:
        output_header += "_evening_"
    
    output.export(f"output/{output_header}gas_lv.mp3", format="mp3", bitrate="192k")

def main():
    # parser = argparse.ArgumentParser(description="Count overlapping DNA k-mers")
    # parser.add_argument("--input", required=True, type=str)
    # args = parser.parse_args()

    csv_ls = ["data/2026-12-12_evening.csv", "data/2026-12-13_morning.csv"]

    for csv_path in csv_ls:

        # csv_path = "data/2026-12-12_afternoon.csv"

        data = pd.read_csv(csv_path)

        timestamp = data["timestamp"].to_numpy()
        moisture_level = data["moisture_level"].to_numpy()
        light_value = data["light_value"].to_numpy()
        gas_value = data["gas_value"].to_numpy()

        process_moisture_value(moisture_level, timestamp)
        process_light_value(light_value, timestamp)
        process_gas_value(gas_value, timestamp)

if __name__ == "__main__":
    main()
