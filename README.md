# Europe Sales Records

An interactive data visualization of European sales from **2010 to 2017**, built with [D3.js](https://d3js.org/). A choropleth map of Europe shows revenue, cost or profit per country for a selected year, and clicking a country opens detailed charts for that country.

Created as a project for the *Data Visualization* (Vizualizacija podataka) course at the Faculty of Electrical Engineering, Computer Science and Information Technology Osijek (FERIT), J. J. Strossmayer University of Osijek, June 2024. Full project documentation (in Croatian) is in [`Europe_sales_records_documentation.pdf`](Europe_sales_records_documentation.pdf).

## Features

- **Choropleth map of Europe** where color intensity reflects the selected metric for each country, with a tooltip on hover and a dynamic color legend.
- **Year slider (2010–2017)** with a play button that animates the map through the years.
- **Metric slider** to switch between *Total Revenue*, *Total Cost* and *Total Profit*.
- **Europe-wide line chart** showing revenue trends across countries.
- **Per-country detail view** (modal) opened by clicking a country, with bar, line and stacked bar charts covering sales by product type and the revenue trend over the years.

The visualization is designed to answer questions such as:

- Which country earned the most in a given year?
- Which product type sells the most?
- Is more revenue made online or offline?
- What is each country's revenue trend over time?

## Data

| Source | Use |
|---|---|
| [Europe Sales Records](https://www.kaggle.com/datasets/mustafabayar/europe-salesrecords) (Kaggle) | Sales data |
| [map-of-europe GeoJSON](https://github.com/leakyMirror/map-of-europe/tree/master/GeoJSON) | Country boundaries for the map |

The sales dataset (`Europe_Sales_Records.csv`) contains 1,330 orders across 48 countries and 12 product types, with these columns: `Region`, `Country`, `Item Type`, `Sales Channel` (Online/Offline), `Order Priority` (C/M/L/H), `Order Date`, `Order ID`, `Ship Date`, `Units Sold`, `Unit Price`, `Unit Cost`, `Total Revenue`, `Total Cost`, `Total Profit`.

### Data preparation

The CSV was loaded with Python and pandas, cleaned of invalid values, and converted to JSON. The `Region` column was dropped since every record is in Europe. The result, `grouped_data.json`, is keyed by country, with each country's orders grouped under it. The GeoJSON was adjusted so its country names match those in the sales data (`europe_geo_filtered.json`).

## Getting started

The app loads local JSON files with `d3.json`, so it must be served over HTTP. Opening `index.html` directly from the filesystem will not work in most browsers.

1. Clone the repository:
   ```bash
   git clone https://github.com/DoraStern/europe_sales_records.git
   cd europe_sales_records
   ```
2. Start a local web server, for example:
   ```bash
   python -m http.server 8000
   ```
3. Open <http://localhost:8000> in your browser.

An internet connection is required, as D3.js is loaded from the `d3js.org` CDN.

## Project structure

```
├── index.html                  # Main page (map, sliders, charts, modal)
├── scripts.js                  # D3 logic: map, charts, sliders, animation
├── style.css                   # Styling
├── Europe_Sales_Records.csv    # Original dataset
├── grouped_data.json           # Sales data grouped by country
├── europe_geo_filtered.json    # GeoJSON for the map of Europe
├── draw_europe.html            # Early map prototype
├── group_by_year.html          # Experiment: grouping revenue by year, min/max revenue
├── Europe_sales_records_documentation.pdf
└── .gitlab-ci.yml              # GitLab Pages deployment config
```

## Deployment

The `.gitlab-ci.yml` file deploys the site to GitLab Pages from the `main` branch. On GitHub, you can instead enable GitHub Pages (Settings → Pages) to host the site directly from the repository root.

## Tech stack

- JavaScript, HTML, CSS
- [D3.js v7](https://d3js.org/)
- Python / pandas (data preparation)

## Author

Dora Štern, FERIT Osijek
