import json

def find_key_values(data, target_key):
    """Finds all instances of a key in a JSON object and returns their values."""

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

with open("filter-this-json.json", "r") as f:
    data = json.load(f)

# Example usage
json_data = {
    "name": "John",
    "age": 30,
    "address": {
        "city": "New York",
        "country": "USA"
    },
    "hobbies": ["coding", "music", {"name": "reading", "frequency": "daily"}]
}

target_key = "name"
#remove duplicates and sort
values = sorted(list(set(find_key_values(data, target_key))))

print(*values, sep='\n')
