// Define color logic for each measure
// For A and D, PROPEL endorsed Yes — gold = strong Yes
// For B and C, PROPEL endorsed No — gold = strong No

function getColor(feature, measure) {
  const props = feature.properties;
  if (!props.winner) return '#333333';

  const margin = props.margin || 0;

  // For A and D: highlight Yes precincts in gold, No in teal
  if (measure === 'a' || measure === 'd') {
    if (props.winner === 'yes') {
      if (margin > 40) return '#f9ba44';
      if (margin > 20) return '#f0a830';
      return '#c8891a';
    } else {
      if (margin > 40) return '#016366';
      if (margin > 20) return '#024f52';
      return '#022729';
    }
  }

  // For B and C: highlight No precincts in gold, Yes in teal
  if (measure === 'b' || measure === 'c') {
    if (props.winner === 'no') {
      if (margin > 40) return '#f9ba44';
      if (margin > 20) return '#f0a830';
      return '#c8891a';
    } else {
      if (margin > 40) return '#016366';
      if (margin > 20) return '#024f52';
      return '#022729';
    }
  }

  return '#333333';
}

function styleFeature(feature, measure) {
  return {
    fillColor: getColor(feature, measure),
    weight: 0.5,
    opacity: 1,
    color: '#022729',
    fillOpacity: 0.8
  };
}

// Initialize map
const map = L.map('map-props', {
  minZoom: 11,
  maxZoom: 18,
  maxBounds: [
    [37.6398, -122.5800],
    [37.9298, -122.3000]
  ],
  maxBoundsViscosity: 1.0
}).setView([37.7749, -122.4194], 12);

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  maxZoom: 19,
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>'
}).addTo(map);

// Track current layer and measure
let currentLayer = null;
let currentMeasure = 'a';

// Legend control
const legend = L.control({ position: 'bottomright' });
legend.onAdd = function() {
  const div = L.DomUtil.create('div', 'legend');
  div.id = 'prop-legend';
  return div;
};
legend.addTo(map);

function updateLegend(measure) {
  const propelSide = (measure === 'a' || measure === 'd') ? 'Yes' : 'No';
  const againstSide = propelSide === 'Yes' ? 'No' : 'Yes';
  document.getElementById('prop-legend').innerHTML = `
    <h4>Prop ${measure.toUpperCase()} — PROPEL endorsed ${propelSide}</h4>
    <div><span style="background:#f9ba44"></span>Strong ${propelSide} (40%+ margin)</div>
    <div><span style="background:#f0a830"></span>Moderate ${propelSide} (20–40%)</div>
    <div><span style="background:#c8891a"></span>Narrow ${propelSide}</div>
    <div><span style="background:#016366"></span>Narrow ${againstSide}</div>
    <div><span style="background:#022729"></span>Strong ${againstSide}</div>
    <div><span style="background:#333333"></span>No data</div>
  `;
}

// Toggle control
const toggle = L.control({ position: 'topright' });
toggle.onAdd = function() {
  const div = L.DomUtil.create('div', 'prop-toggle');
  div.innerHTML = `
    <button class="prop-btn active" data-measure="a">Prop A</button>
    <button class="prop-btn" data-measure="b">Prop B</button>
    <button class="prop-btn" data-measure="c">Prop C</button>
    <button class="prop-btn" data-measure="d">Prop D</button>
  `;
  L.DomEvent.disableClickPropagation(div);
  return div;
};
toggle.addTo(map);

// Load a measure layer
function loadMeasure(measure) {
  if (currentLayer) {
    map.removeLayer(currentLayer);
  }

  fetch(`data/prop_${measure}_precincts.geojson`)
    .then(response => response.json())
    .then(data => {
      currentLayer = L.geoJSON(data, {
        style: feature => styleFeature(feature, measure),
        onEachFeature: function(feature, layer) {
          const p = feature.properties;
          if (p.winner) {
            layer.bindPopup(`
              <strong>Precinct ${p.Prec_2025}</strong><br>
              Yes: ${p.yes} (${p.yes_pct}%)<br>
              No: ${p.no} (${p.no_pct}%)<br>
              Undervotes: ${p.undervotes} (${p.undervote_pct}%)<br>
              Total votes: ${p.total}
            `);
          }
        }
      }).addTo(map);

      currentMeasure = measure;
      updateLegend(measure);

      // Update active button state
      document.querySelectorAll('.prop-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.measure === measure);
      });
    });
}

// Wire up buttons
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('prop-btn')) {
    loadMeasure(e.target.dataset.measure);
  }
});

// Load Prop A on page load
loadMeasure('a');