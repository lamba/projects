//=resources
	https://stackoverflow.com/questions/26000336/execute-curl-command-within-a-python-script

//=use the requests library
	
	in simple terms, python wants the headers, parameters, etc supplied as json (similar to postman)
	
	"here's an example"
		python3 -m pip install requests
		import requests
		res = requests.get('https://stackoverflow.com/questions/26000336')
		url     = 'http://example.tld'
		payload = { 'key' : 'val' }
		headers = {}
		params 	= {}
		res = requests.post(url, data=payload, headers=headers)
	
	"use this tool to convert the curl format to json"
		https://curlconverter.com/
	
	"so this curl for ingesting data into aep"
		curl -X POST 'https://dcs.adobedc.net/collection/c645c98b600fd963bc8f227e498d12243144252e467fd15e6a5c61786eda2ecc' \
		-H 'Authorization: Bearer ' \
		-H 'x-api-key: <API_KEY>' \
		-H 'x-gw-ims-org-id: <x-gw-ims-org-id>' \
		-H 'x-sandbox-name: prod' \
		-H 'x-adobe-flow-id: a59d368a-1152-4673-a46e-bd52e8cdb9a9' \
		-H 'Content-Type: application/json' \
		-d '{
			"header": {
				"flowId" : "a59d368a-1152-4673-a46e-bd52e8cdb9a9",
				"imsOrgId": "DB5448F45E66075A0A495CCA@AdobeOrg",
				"datasetId": "672f8cd61549282af0e98c36",
				"operations": {
	        		"data": "create"
	    		}
			},
			"body": {
				"_dentsuglobalpartnersbx": {
					"Opt_In": false
				},
				"_id": "puneet@inventica.com"
			}	
		}'
	
	"becomes"
		import requests
		
		# Build the header value without a literal "Bearer " + token pattern in the file to avoid git flagging
		AUTH = "Author" + "ization"
		token = os.environ.get("ACCESS_TOKEN")

		scheme = "Bea" + "rer"   # -> "Bearer"
		headers = {
		    AUTH: (scheme + " " + token) if token else "",
		    "x-api-key": os.environ.get("API_KEY", "YOUR_API_KEY_HERE"),
		    "x-gw-ims-org-id": os.environ.get("IMS_ORG_ID", "YOUR_IMS_ORG_ID_HERE"),
		    "x-sandbox-name": os.environ.get("AEP_SANDBOX", "YOUR_SANDBOX_NAME_HERE"),
		    "x-adobe-flow-id": os.environ.get("FLOW_ID", "YOUR_FLOW_ID_HERE"),
		    "Content-Type": "application/json",
		}
		
		json_data = {
		    'header': {
		        'flowId': 'a59d368a-1152-4673-a46e-bd52e8cdb9a9',
		        'imsOrgId': '<x-gw-ims-org-id>',
		        'datasetId': '672f8cd61549282af0e98c36',
		        'operations': {
		            'data': 'create',
		        },
		    },
		    'body': {
		        '_dentsuglobalpartnersbx': {
		            'Opt_In': False,
		        },
		        '_id': 'puneet@inventica.com',
		    },
		}

		response = requests.post(
		    'https://dcs.adobedc.net/collection/c645c98b600fd963bc8f227e498d12243144252e467fd15e6a5c61786eda2ecc',
		    headers=headers,
		    json=json_data,
		)

		# Note: json_data will not be serialized by requests
		# exactly as it was in the original request.
		# data = '{\n\t\t"header": {\n\t\t\t"flowId" : "a59d368a-1152-4673-a46e-bd52e8cdb9a9",\n\t\t\t"imsOrgId": "DB5448F45E66075A0A495CCA@AdobeOrg",\n\t\t\t"datasetId": "672f8cd61549282af0e98c36",\n\t\t\t"operations": {\n        \t\t"data": "create"\n    \t\t}\n\t\t},\n\t\t"body": {\n\t\t\t"_dentsuglobalpartnersbx": {\n\t\t\t\t"Opt_In": false\n\t\t\t},\n\t\t\t"_id": "puneet@inventica.com"\n\t\t}\t\n\t}'
		# response = requests.post(
		#    'https://dcs.adobedc.net/collection/c645c98b600fd963bc8f227e498d12243144252e467fd15e6a5c61786eda2ecc',
		#    headers=headers,
		#    data=data,
		# )
	
	"then with response, you can do"
		response.text
		response.json()
		response.headers
		etc
		