import json
import csv

def load_results(filename):
    results = {}
    with open(filename) as f:
        reader = csv.DictReader(f)
        for row in reader:
            results[int(row['precinct'])] = row
    return results

def join_to_geojson(geojson, results, fields):
    matched = 0
    unmatched = 0
    for feature in geojson['features']:
        precinct_id = feature['properties'].get('Prec_2025')
        if precinct_id in results:
            r = results[precinct_id]
            for field in fields:
                val = r[field]
                try:
                    feature['properties'][field] = float(val) if '.' in str(val) else int(val)
                except:
                    feature['properties'][field] = val
            matched += 1
        else:
            for field in fields:
                feature['properties'][field] = None
            unmatched += 1
    return geojson, matched, unmatched

# Load base geojson
with open('precincts.geojson') as f:
    base = json.load(f)

# Filter phantom precinct
base['features'] = [f for f in base['features'] 
    if f['properties'].get('Prec_2025') != 9903]

# CA-11
import copy
geojson = copy.deepcopy(base)
results = load_results('data/ca11_results.csv')
fields = ['wiener', 'wiener_pct', 'chan', 'chan_pct', 
          'chakrabarti', 'chakrabarti_pct', 'total', 'leader']
geojson, matched, unmatched = join_to_geojson(geojson, results, fields)
with open('data/ca11_precincts.geojson', 'w') as f:
    json.dump(geojson, f)
print(f"CA-11: Matched {matched}, Unmatched {unmatched}")

# Ballot measures
for letter in ['a', 'b', 'c', 'd']:
    geojson = copy.deepcopy(base)
    results = load_results(f'data/prop_{letter}_results.csv')
    fields = ['yes', 'yes_pct', 'no', 'no_pct', 'total', 
              'undervotes', 'undervote_pct', 'winner', 'propel_won', 'margin']
    geojson, matched, unmatched = join_to_geojson(geojson, results, fields)
    with open(f'data/prop_{letter}_precincts.geojson', 'w') as f:
        json.dump(geojson, f)
    print(f"Prop {letter.upper()}: Matched {matched}, Unmatched {unmatched}")