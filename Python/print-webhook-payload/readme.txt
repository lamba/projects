extra "body" wrapper in postman request
	code was working with the lambda test, but not with postman
	turns out postman is adding an extra body wrapper around the json
	so had to remove the extraneous body wrapper in postman
extra "dict" conversion for postman request
	also, the postman payload has to be converted to dict for some reason, whereas the test payload doesn't
	so i added a conditional for that
no "authorization" token needed
	my postman requests don't have the authorization token, and they still work fine
opt-in as "boolean"?
	sending as boolean (instead of string, which i was doing earlier, just for simplicity), which is what the aep endpoint wants, seems to just work without coding changes
