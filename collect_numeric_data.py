import PCF8591 as ADC # For moisture sensor and photoresistor
from gpiozero import DigitalInputDevice # For gas module
from gpiozero import InputDevice # For vibration sensor
import time
import csv
from datetime import datetime

ADC.setup(0x48)

INTERVAL = 15 * 60

def start_csv():
	""" numeric (0-255) data amd binary (0,1) data are stored in different csv
		to avoid redundant N/A values 
	"""
	with open("raw_data_numeric.csv", "a", newline = "") as file:
		writer = csv.writer(file)
		writer.writerow(["timestamp", "moisture_level", "light_value"])
    

def collect_data():
	""" 
	"""
	while True: # While true is probably a wrong condition, but haven't thought of what the correct loo condition is
		moisture_value = ADC.read(2)
		light_value = ADC.read(0)
		
		timestamp = datetime.now().isoformat(timespec = "seconds")
		
		with open("moisture_data.csv", "a", newline = "") as file:
			writer = csv.writer(file)
			writer.writerow([timestamp, moisture_value, light_value])
			
		time.sleep(INTERVAL)

def main():
	start_csv()
	collect_data()
	
if __name__ == "__main__":
	main()
