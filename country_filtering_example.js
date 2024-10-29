selected_countries = ["ABW", "AFE"]
graph_mode = true
render({
	title: selected_countries.toString(),
	data: { values: population_data},
	mark: { type: "line" },
	transform: [
		{ filter: { field: "CountryCode", oneOf: selected_countries} }
	],
	encoding: {
		x: {
			field: "Year",
			type: "temporal"
		}, y: {
			field: "Population",
			type: "quantitative",
			scale: { type: (graph_mode ? "log" : "linear") }
		}, color: {
			field: "CountryCode",
			type: "nominal"
		}
	}
})




