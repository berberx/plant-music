from gpiozero import DigitalInputDevice
import PCF8591 as ADC
import time

# Initialize digital input
mq2 = DigitalInputDevice(17)

# Initialize analog-to-digital converter
ADC.setup(0x48)

try:
    while True:
        # Digital reading
        if mq2.value == 0: 
            print("Gas!")
        else:
            print("No Gas!")

        # Analog reading
        analog_value = ADC.read(2)
        print("Analog value:", analog_value)
        
        photoresistor_value = ADC.read(0)
        print(photoresistor_value)

        time.sleep(1)

except KeyboardInterrupt:
    print("Exit")

finally:
    mq2.close()
