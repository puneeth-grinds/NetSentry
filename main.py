import yaml
from pathlib import path 

def load_config(filename):
    try:
        with open(filename) as file:
            config = yaml.safe_load(file)
    
    except FileNotFoundError:
        raise ValueError(f"Can't find config file: {path}")
    except yaml.YAMLError as error:
        raise ValueError(f"Config has invalid YAML: {error}")
    
    for key in ("database","ports","subnet"):
        if key not in config:
            raise ValueError(f"Missing config key: {key}")
        

filename = "config.yaml"