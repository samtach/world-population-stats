var selected_year = 2020

function updateYear(year) {
    document.getElementById("yearDisplay").textContent = year;
    selected_year = year
  }

  

  async function loadData() {
    const worldData = await fetch("https://vega.github.io/vega-datasets/data/world-110m.json").then(response => response.json());
  
    const countriesData = topojson
      .feature(worldData, worldData.objects.countries)
      .features
      .filter(d => d.id >= 0);
  
    const topoIDs = countriesData.map(d => d.id);
  
    const regionID = await d3.csv("all.csv", d3.autoType)
      .then(data => data.filter(d => topoIDs.includes(d["country-code"]) && d.name !== "Antarctica"));
  
    const countries = regionID.map(d => d["alpha-3"]);
  
    const regions = (() => {
      function uniqBy(a, key) {
        const seen = {};
        return a.filter(item => {
          const k = key(item);
          return seen.hasOwnProperty(k) ? false : (seen[k] = true);
        });
      }
  
      const full_reg = regionID.map(d => [d["sub-region"], d["sub-region-code"]]);
      const small_reg = uniqBy(full_reg, JSON.stringify).filter(d => d[0] !== null);
      small_reg.unshift(["None Selected", -1]);
      return small_reg;
    })();
  
    const population_data = await d3.csv("pop_data_2.csv", d3.autoType)
      .then(data => data.filter(d => countries.includes(d["CountryCode"])));
  
    const graph_mode = true // toggle linear,log on graph
    //const selected_countries = ["ABW", "AFE"]

    const chart = {
      hconcat: [
        {
          mark: { type: "geoshape", stroke: "black", strokeWidth: 1 },
          data: { values: countriesData },
          transform: [
            {
              lookup: "id",
              from: {
                data: { values: regionID },
                key: "country-code",
                fields: ["alpha-3", "sub-region-code"]
              },
              groupby: "sub-region-code"
            }
          ],
          params: [{
            name: "region",
            select: { type: "point", fields: ["sub-region-code"] },
            bind: {
              input: "select",
              options: regions,
              labels: regions.map(d => d[0]),
              name: "Regions: "
            }
          }],
          projection: { type: "naturalEarth1" },
          width: 400,
          height: 400,
          encoding: {
            opacity: {
              condition: { param: "region", value: 0.75 },
              value: 0.05
            }
          }
        },
  
        {
          title: " Population(s) in " + selected_year,
          data: { values: population_data},
          mark: { type: "bar" },
          transform: [
            {
              lookup: 'CountryCode', 
              from: 
                {
                  data: { values: regionID },
                  key: 'alpha-3',
                  fields: ['sub-region-code']
                },
              groupby: 'sub-region-code'
            },
            {
              filter: { param: 'region'}
            },
            { filter: { field: "Year", equal: selected_year } }
          ],
          width: 400,
          height: 400,
          encoding: {
            x: {
              field: "Country",
              type: "nominal"
            }, y: {
              field: "Population",
              type: "quantitative",
              scale: { type: (graph_mode ? "log" : "linear") }
            }, color: {
              field: "CountryCode",
              type: "nominal"
            }
          }
        }
      ]
    };
  
    return chart;
  }
  
  // debug: vegaEmbed("#vis", chartSpec).catch(console.error);
  async function renderChart() {
    const chartSpec = await loadData();
    vegaEmbed("#vis", chartSpec);
  }
  
  renderChart();
  