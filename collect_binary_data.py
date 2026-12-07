from gpiozero import DigitalInputDevice # For gas module
from gpiozero import InputDevice # For vibration sensor
import time
import csv
from datetime import datetime


def start_csv():
	""" numeric (0-255) data amd binary (0,1) data are stored in different csv
		to avoid redundant N/A values 
	"""
	with open("raw_data_binary.csv", "a", newline = "") as file:
		writer = csv.writer(file)
		writer.writer.writerow(["timestamp", "gas"])
        
def collect_data():
	""" Collect binary gas value (0 or 1)
	"""
	gas_sensor = InputDevice(17)
    
	while True:
		timestamp = datetime.now().isoformat(timespec = "seconds")

		with open("raw_data_binary.csv", "a", newline = "") as file:
			writer = csv.writer(file)
			writer.writer.writerow([timestamp, gas_sensor.value])

		time.sleep(1)

def main():
	start_csv()
	collect_data()
	
if __name__ == "__main__":
	main()
