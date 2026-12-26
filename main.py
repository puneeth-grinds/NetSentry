import yaml
from urllib.parse import urlparse

def load_config(filename):
    try:
        with open(filename) as file:
            config = yaml.safe_load(file)
    
    except FileNotFoundError:
        raise ValueError(f"Can't find config file: {filename}")
    except yaml.YAMLError as error:
        raise ValueError(f"Config has invalid YAML: {error}")
    
    for key in ("database","ports","subnet"):
        if key not in config:
            raise ValueError(f"Missing config key: {key}")
    
    for port in config["ports"]:
        if not isinstance(port, int) or not 1 <= port <= 65535:
            raise ValueError(f"Invalid Port: {port}")
    
    database_url = config["database"]
    parsed = urlparse(database_url)
    
    print(parsed)
    print(parsed.path)
    print(parsed.path.lstrip("/"))
    

     
    return config

if __name__ == "__main__":
    config = load_config("config.yaml")