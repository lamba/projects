import json

# To run, 
#   execute the test 
#   or add a trigger to invoke it from the outside world, e.g. a Github webhook
#	or call api gateway url from postman

def check_type(var):
    if isinstance(var, str):
        return "string"
    elif isinstance(var, dict):
        return "dict"
    else:
        return "other"

def print_req_payload(payload):
    payload = json.dumps(payload)
    payload = json.loads(payload)
    print('Print request payload, from PSL Lambda')
    print("payload:", payload)
    payload_type = check_type(payload)
    print("payload type is:", payload_type)
    if isinstance(payload, str):
    	# i.e. if using postman
        payload = json.loads(payload)
    id = payload["id"]
    opt_in = payload["opt-in"]
    print("id:", id)
    print("opt-in:", opt_in)
    return {
        'statusCode': 200,
        'body': json.dumps('Print request payload, from PSL Lambda!')
    }

# Lambda entry point
def lambda_handler(event, context):
    print("event:", event)
    body = event['body'] 
    print("body:", body)
    try:
        data = json.dumps(body)
        print("data:", data)
    except json.JSONDecodeError:
        return {
            'statusCode': 400,
            'body': json.dumps('Invalid JSON payload')
        }
    return print_req_payload(body)
