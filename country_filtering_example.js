selected_countries = ["ABW", "AFE"]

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
			type: "quantitative"
		}, color: {
			field: "CountryCode",
			type: "nominal"
		}
	}
})




