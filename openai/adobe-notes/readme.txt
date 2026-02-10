resources
	https://www.youtube.com/watch?v=xo_iRQaFxb0
	https://aicodejournal.com/how-to-upload-a-document-to-chatgpt-using-the-openai-api/
	https://medium.com/@ingridwickstevens/extract-structured-data-from-unstructured-text-using-llms-71502addf52b
error
	You tried to access openai.ChatCompletion, but this is no longer supported in openai>=1.0.0 - see the README at https://github.com/openai/openai-python for the API.
	You can run `openai migrate` to automatically upgrade your codebase to use the 1.0.0 interface.
openai migrate
	analyzes the entire code base, including the python libraries
error
	openai.RateLimitError: Error code: 429 - {'error': {'message': 'Request too large for gpt-3.5-turbo in organization org-moVi9e6s8e6PtDycBv5G2Ew5 on tokens per min (TPM): 
	Limit 200000, Requested 217113. The input or output tokens must be reduced in order to run successfully. 
	Visit https://platform.openai.com/account/rate-limits to learn more.', 'type': 'tokens', 'param': None, 'code': 'rate_limit_exceeded'}}
my file has 17016 lines
	changed model to text-embedding-3-small, which allows 1 m tokens per min (tpm)
error
	openai.PermissionDeniedError: Error code: 403 - {'error': {'message': 'You are not allowed to sample from this model', 'type': 'invalid_request_error', 'param': None, 'code': None}}
added this code to list available models
	my_models = openai.models.list()
	models_list = my_models.data
	dalle_models = [model for model in models_list if 'dall-e' in model.id]
	for model in dalle_models:
	    print(model)
even listed models don't appear to be available
deleted 1300 lines out of 17 k
error
	openai.BadRequestError: Error code: 400 - {'error': {'message': 
	"This model's maximum context length is 16385 tokens. However, your messages resulted in 193274 tokens. Please reduce the length of the messages.", 
	'type': 'invalid_request_error', 'param': 'messages', 'code': 'context_length_exceeded'}}
so it's ability to process is really quite limited!
another possible solution
	resources
		https://www.youtube.com/watch?v=eNKu307k59g
		https://medium.com/geekculture/word-embeddings-in-ai-10a9e430cb59
		https://github.com/ruoccofabrizio/azure-open-ai-embeddings-qna
	word embedding
		Word embedding has long been the defacto text representation in AI.
		Text embeddings are a way to convert words or phrases from text into numerical data that a machine can understand.
		so the idea is to 
			convert your document to work embeddings
			then use similarity measurements to process your large documents
			and then you bring only the relevant text from your documents to the prompt to help the llm answer your question
