// ===== Observable notebook: City Air Quality (Task 6) =====
// Paste each block into its OWN JavaScript cell, in order.
// First: click the paperclip (File attachments) and attach air_quality.csv

// ---------- Cell 1: setup ----------
import vegaEmbed from "npm:vega-embed";

// ---------- Cell 2: load data ----------
data = FileAttachment("air_quality.csv").csv({typed: true})

// ---------- Cell 3: station dropdown ----------
viewof station = Inputs.select(
  ["Industrial Zone", "City Center", "Green Park"],
  {label: "Station", value: "Industrial Zone"}
)

// ---------- Cell 4: alert-limit slider (30 to 150, start 75) ----------
viewof limit = Inputs.range([30, 150], {label: "Alert limit", step: 1, value: 75})

// ---------- Cell 5: data for the selected station ----------
stationData = data.filter(d => d.station === station)

// ---------- Cell 6: valid readings only ----------
validData = stationData.filter(d => d.pm25 != null)

// ---------- Cell 7: line chart (updates with both controls) ----------
{
  const box = document.createElement("div");
  await vegaEmbed(box, {
    "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
    "width": 700,
    "height": 320,
    "title": `Daily PM2.5 - ${station} (limit ${limit})`,
    "data": {"values": validData},
    "layer": [
      {
        "mark": {"type": "line", "point": true},
        "encoding": {
          "x": {"field": "date", "type": "temporal", "title": "Date"},
          "y": {"field": "pm25", "type": "quantitative", "title": "PM2.5"},
          "tooltip": [
            {"field": "date", "type": "temporal"},
            {"field": "pm25", "type": "quantitative"}
          ]
        }
      },
      {
        "mark": {"type": "rule", "color": "red", "strokeDash": [6, 4]},
        "encoding": {"y": {"datum": limit}}
      }
    ]
  });
  return box;
}

// ---------- Cell 8: days above the limit ----------
daysAbove = validData.filter(d => d.pm25 > limit)

// ---------- Cell 9: count of days above the limit ----------
md`### Days above ${limit}: **${daysAbove.length}** (out of ${validData.length} valid readings at ${station})`

// ---------- Cell 10: table of those days ----------
Inputs.table(daysAbove, {columns: ["date", "station", "pm25", "temperature_c", "wind_speed_kmh"]})

// ---------- Cell 11: missing readings for the selected station ----------
missing = stationData.filter(d => d.pm25 == null)

// ---------- Cell 12: table of missing readings ----------
Inputs.table(missing, {columns: ["date", "station", "pm25", "temperature_c", "wind_speed_kmh"]})

// ---------- Cell 13 (Task 7): Markdown cell. Choose "Markdown" cell type ----------
/*
## Recommendation
1. **Industrial Zone needs action first**: it has the highest average PM2.5 (about 95), above City Center (about 77) and Green Park (about 49).
2. **Evidence**: with the limit at 75 it has about 74 days above it, versus about 51 for City Center and 8 for Green Park.
3. **Trend**: every station got worse from August to October (Industrial Zone about 78 to 113), so waiting makes it worse.
4. **Wind**: PM2.5 falls as wind speed rises (strong negative relationship), but this shows association, not proof of cause.
5. **Limitation**: only 3 months, 3 stations, and 12 readings are missing (more at Industrial Zone), so seasonal and long-term conclusions are limited.
*/
