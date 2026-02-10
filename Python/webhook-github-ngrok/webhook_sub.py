# launches website webhook listener on localhost 5005

from flask import Flask, request, abort, jsonify
import requests
from requests_toolbelt.utils import dump
import json

app = Flask(__name__)

@app.route('/')
def api_root():
	return('Webhook Subscriber/Listener.')

@app.route('/webhook_sub', methods=['POST'])
def webhook_sub():
	if request.method == 'POST':
		print(request)
		return 'success', 200
	else:
		abort(400)

# Finds all instances of a key in a JSON object and returns their values.
def find_key_values(data, target_key):
    values = []
    def search(obj):
        if isinstance(obj, dict):
            for key, value in obj.items():
                if key == target_key:
                    values.append(value)
                elif isinstance(value, (dict, list)):
                    search(value)
        elif isinstance(obj, list):
            for item in obj:
                search(item)
    search(data)
    return values

class bcolors:
	OKGREEN = '\033[92m'
	WARNING = '\033[93m'
	ENDC = '\033[0m'

@app.route('/github', methods=['POST'])
def github():
	if request.headers.get('X-GitHub-Event'):
		print(request.get_json())
	data = request.get_json()
	target_key = "stargazers_count"
	values = find_key_values(data, target_key)
	if values[0] == 1:
		print(bcolors.OKGREEN + "STARRED! :)" + bcolors.ENDC)
		return 'success', 200
	elif values[0] == 0:
		print(bcolors.WARNING + "UNSTARRED! :(" + bcolors.ENDC)
		return 'success', 200
	else:
		abort(400)

if __name__ == '__main__':
	app.run(debug=True, port=5005)
