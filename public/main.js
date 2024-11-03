const width = 500
const height = 500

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
    const small_reg = uniqBy(full_reg, JSON.stringify)
        .filter(d => d[0] !== null);

    small_reg.sort((a, b) => a[0].localeCompare(b[0]));

    small_reg.unshift(["None Selected", -1]);
    return small_reg;
})();
  

  const population_data = await d3.csv("pop_data_2.csv", d3.autoType)
    .then(data => data.filter(d => countries.includes(d["CountryCode"])));

  const graph_mode = false // toggle linear,log on graph

  const reg_select = {
    name: 'region',
    select: { type: 'point', fields: ['sub-region-code'] },
    bind: {
      input: 'select', 
      options: regions.map(d => d[1]),
      labels: regions.map(d => d[0]),
      name: 'Regions: ' 
    }
};

  const years = (() => { // array of subregion codes
    function uniqBy(a, key) { // https://stackoverflow.com/questions/9229645/remove-duplicate-values-from-js-array
      var seen = {};
      return a.filter(function(item) {
          var k = key(item);
          return seen.hasOwnProperty(k) ? false : (seen[k] = true);
      })
    }
    
    const full_reg = population_data.map(d => d['Year'])
    const small_reg = uniqBy(full_reg, JSON.stringify)
    // small_reg.splice(0,0,["None Selected", -1]) // added unselected first element, might be a better way to do this
    return small_reg
  })();

  const year_select = { // add year selection
    name: 'year_select',
    select: {type: 'point', fields: ['Year']},
    bind: {
      input: 'range',
      options: years,
      min: '1960',
      max: '2020',
      step: '1',
      name: 'Year: '
    }
  };

  const chart = {
    hconcat: [
      {
        mark: { type: "geoshape", stroke: "black", strokeWidth: 1, fill: "#42692f"},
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
        params: [reg_select],
        projection: { type: "naturalEarth1" },
        width: width,
        height: height,
        encoding: {
          opacity: {
            condition: { param: "region", value: 0.75 },
            value: 0.05
          }
        }
      },

      {
        title: " Population",
        data: { values: population_data},
        mark: { type: "bar", fill: "#42692f" },
        params: [year_select],
        transform: [
          {
            lookup: 'CountryCode', 
            from: 
              {
                data: { values: regionID },
                key: 'alpha-3',
                fields: ['sub-region-code', 'name']
              },
            groupby: 'sub-region-code'
          },
          {
            filter: { param: 'region'} // filter countries by region
          },
          {
            filter: { param: 'year_select' } // filter countries by year
          },
          // // filter to top 10 in region
          // {
          //   window: [{
          //     op: 'rank',
          //     as: 'rank',
          //   }],
          //   sort: [{field: 'Population', order: 'descending'}],
          //   // groupby: 'sub-region-code'
          // },
          // {
          //   filter: 'datum.rank <= 100'
          // }
        ],
        width: width,
        height: height,
        encoding: {
          y: {
            field: 'name',
            type: "nominal",
            title: 'Country',
            sort: {field: 'Population', order: 'descending'},
          }, x: {
            field: "Population",
            type: "quantitative",
            scale: { type: (graph_mode ? "log" : "linear") }
          }
        }
      },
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
  