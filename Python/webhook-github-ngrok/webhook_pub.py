import requests

# this is the webhook pub call
url = 'http://127.0.0.1:5005/webhook_sub'

response = requests.post(url)

print(response.content)
