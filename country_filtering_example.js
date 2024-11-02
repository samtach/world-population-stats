selected_countries = ["ABW", "AFE"]
graph_mode = true
selected_year = 2020
render({
	title: selected_countries.toString() + " Population(s) in " + selected_year,
	data: { values: population_data},
	mark: { type: "bar" },
	transform: [
		{ filter: { field: "CountryCode", oneOf: selected_countries } },
		{ filter: { field: "Year", equal: selected_year } }
	],
	encoding: {
		x: {
			field: "Year",
			type: "temporal"
		}, y: {
			field: "Population",
			type: "quantitative",
			scale: { type: (graph_mode ? "log" : "linear") }
		}
	}
})




