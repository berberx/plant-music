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
        writer.writerow(["timestamp", "vibration"])
        
def collect_data():
	vibration_sensor = InputDevice(17)
    
    while True: # Loop invariant is incorrect but haven't thought of the correct way yet
		moisture_value = ADC.read(2)
		light_value = ADC.read(0)
		
		timestamp = datetime.now().isoformat(timespec = "seconds")
		
		with open("moisture_data.csv", "a", newline = "") as file:
			writer = csv.writer(file)
			writer.writerow([timestamp, vibration_sensor.value])
			
		time.sleep(1)

def main():
	start_csv()
	collect_data()
	
if __name__ == "__main__":
	main()
