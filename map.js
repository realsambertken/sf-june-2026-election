function getColor(leader) {
  switch(leader) {
    case 'wiener': return '#00b1b8';
    case 'chan': return '#f9ba44';
    case 'chakrabarti': return '#50c0a9';
    default: return '#333333';
  }
}

function style(feature) {
  return {
    fillColor: getColor(feature.properties.leader),
    weight: 0.5,
    opacity: 1,
    color: '#022729',
    fillOpacity: 0.7
  };
}

function addMask(map) {
  fetch('data/sf_boundary.geojson')
    .then(response => response.json())
    .then(sfData => {
      const worldCoords = [
        [-180, -90], [180, -90], [180, 90], [-180, 90], [-180, -90]
      ];

      const geometry = sfData.features[0].geometry;
      let holes = [];

      if (geometry.type === 'Polygon') {
        holes = geometry.coordinates;
      } else if (geometry.type === 'MultiPolygon') {
        geometry.coordinates.forEach(polygon => {
          holes = holes.concat(polygon);
        });
      }

      const maskGeoJSON = {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [worldCoords, ...holes]
        }
      };

      L.geoJSON(maskGeoJSON, {
        style: {
          fillColor: '#022729',
          fillOpacity: 1,
          stroke: false
        }
      }).addTo(map);
    });
}

const map = L.map('map', {
  minZoom: 11,
  maxZoom: 18,
  maxBounds: [
    [37.6398, -122.5800],
    [37.9298, -122.3000]
  ],
  maxBoundsViscosity: 1.0,
  background: false
}).setView([37.7749, -122.4194], 12);

addMask(map);

const legend = L.control({ position: 'bottomright' });

legend.onAdd = function() {
  const div = L.DomUtil.create('div', 'legend');
  div.innerHTML = `
    <h4>CA-11 Leader by Precinct</h4>
    <div><span style="background:#00b1b8"></span>Scott Wiener</div>
    <div><span style="background:#f9ba44"></span>Connie Chan</div>
    <div><span style="background:#50c0a9"></span>Saikat Chakrabarti</div>
    <div><span style="background:#333333"></span>Not in CA-11</div>
  `;
  return div;
};

legend.addTo(map);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

fetch('data/ca11_precincts.geojson')
  .then(response => response.json())
  .then(data => {
    L.geoJSON(data, {
      style: style,
      onEachFeature: function(feature, layer) {
        const p = feature.properties;
        if (p.leader !== 'no_data') {
          layer.bindPopup(`
            <strong>Precinct ${p.Prec_2025}</strong><br>
            Wiener: ${p.wiener} (${p.wiener_pct}%)<br>
            Chan: ${p.chan} (${p.chan_pct}%)<br>
            Chakrabarti: ${p.chakrabarti} (${p.chakrabarti_pct}%)<br>
            Total votes: ${p.total}
          `);
        }
      }
    }).addTo(map);
  });