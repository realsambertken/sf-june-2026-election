import json
import csv

# Load precinct shapes
with open('precincts.geojson') as f:
    geojson = json.load(f)

# Load vote results
results = {}
with open('data/ca11_results.csv') as f:
    reader = csv.DictReader(f)
    for row in reader:
        results[int(row['precinct'])] = row

# Join them
matched = 0
unmatched = 0

for feature in geojson['features']:
    precinct_id = feature['properties'].get('Prec_2025')
    if precinct_id in results:
        r = results[precinct_id]
        feature['properties']['wiener'] = int(r['wiener'])
        feature['properties']['wiener_pct'] = float(r['wiener_pct'])
        feature['properties']['chan'] = int(r['chan'])
        feature['properties']['chan_pct'] = float(r['chan_pct'])
        feature['properties']['chakrabarti'] = int(r['chakrabarti'])
        feature['properties']['chakrabarti_pct'] = float(r['chakrabarti_pct'])
        feature['properties']['total'] = int(r['total'])
        feature['properties']['leader'] = r['leader']
        matched += 1
    else: 
        feature['properties']['leader'] = 'no_data'
        unmatched += 1

# Write output
with open('data/ca11_precincts.geojson', 'w') as f:
    json.dump(geojson, f)

print(f"Matched: {matched}, Unmatched: {unmatched}")