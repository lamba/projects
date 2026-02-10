import requests
import signal
import time  

url = 'http://inventica.com'

response = requests.get(url)

print(response.content)

def signal_handler(signal, frame):
    global interrupted
    interrupted = True

signal.signal(signal.SIGINT, signal_handler)


interrupted = False

while True:
    print("Looping continuously. Interrupt me with ctrl-c")
    time.sleep(3)
    print("Doing something.")

    if interrupted:
        print("Interrupted via ctrl-c. Gotta go!")
        break
