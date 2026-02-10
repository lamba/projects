import openai
import re

openai.api_key = ''

# list available models per my plan
for model in openai.models.list().data:
	print(model)

def read_file(file_path):
    with open(file_path, 'r') as file:
        return file.read()

def ask_question(prompt, question):
    response = openai.chat.completions.create(model='gpt-3.5-turbo',
    # response = openai.chat.completions.create(model='gpt-4',
    # response = openai.chat.completions.create(model='text-embedding-3-large',
    # response = openai.chat.completions.create(model='text-embedding-3-small',
    # response = openai.chat.completions.create(model='gpt-4.0-turbo',
    messages=[
        {'role':'system', 'content':'You are a helpful assistant. The first prompt will be a long text,'
                                    'and any messages that you get be regarding that. Please answer any '
                                    'questions and requests having in mind the first prompt '},
        {'role':'user', 'content': prompt},
        {'role':'user', 'content': question}
    ])
    return response.choices[0].message.content

# Read your file's content
file_content = read_file('adobe-notes-101924.txt')

# Ask a question about the file's content
question = input('Please type a question/prompt for OpenAI, with respect to the uploaded file: ')
response = ask_question(file_content, question)
formatted_response = re.sub(r'(\. )', '.\n', response)

print(formatted_response)
