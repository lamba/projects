from flask import Flask, request, abort

app = Flask(__name__)


@app.route('/webhook_sub', methods=['POST'])


def webhook_sub():
	if request.method == 'POST':
		print(request)
		return 'success', 200
	else:
		abort(400)

if __name__ == '__main__':
	app.run()

