resources
	https://www.youtube.com/watch?v=HQLRPWi2SeA
dependencies
	after activating venv, install flask, requests, requests_toolbelt
webhook_sub
	the listener that will launch a website on localhost 5005
http://127.0.0.1:5005/webhook_sub
	reports Method Not Allowed
	because your browser by default calling the GET method on your sub url
	our webhook pub though will send a post request, so we're good
	the webhook will run each time you run webhook_pub
github
	todos > settings > webhooks
ngrok
	to experiment with an actual webhook (e.g. sap customer data could cdc for enterprise), use ngrok to create a public url that forwards to your localhost - SO COOL!
	ngrok http http://localhost:5005
		will allow github's webhook to reach my localhost
	https://dashboard.ngrok.com/endpoints
		lists the external url github should hit
		e.g. https://099f-67-189-169-85.ngrok-free.app
	getting a 403 error
		switched port to 5005
		works now!
	browsing to the forwarding url https://97f2-67-189-169-85.ngrok-free.app/ displays the main page as expected
	changed the github webhook format to application/json in github
	monitoring
		when you start ngrok, it also publishes a web interface url, e.g. http://127.0.0.1:4040
		it shows a pretty nice view of the webhook payload - wish i had seen this earlier!
	error
		405 - POST method not allowed
		whatever url ngrok gives you, add the /github endpoint to the end
