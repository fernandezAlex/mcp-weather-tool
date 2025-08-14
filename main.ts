import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
	name: "mcp-test",
	version: "1.0.0",
});

// 2. Definir las herramientas
// Las herramientas le permite al LLM realizar acciones a través de tu servidor.
server.tool(
	"fetch-weather", // titulo de la herramienta
	"Tool to fetch the weather of a city", // descripción de la herramienta
	{
		city: z.string().describe("City name"),
	},
	async ({ city }) => {
		const response = await fetch(
			`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`
		);
		const data = await response.json();

		if (data.results.length === 0) {
			return {
				content: [
					{
						type: "text",
						text: `No se encontró información para la ciudad ${city}`,
					},
				],
			};
		}

		const { latitude, longitude } = data.results[0];

		// Obtener el clima usando las coordenadas
		const weatherResponse = await fetch(
			`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m&current=temperature_2m,precipitation,is_day,rain&forecast_days=1`
		);
		const weatherData = await weatherResponse.json();
		const { current } = weatherData;

		return {
			content: [
				{
					type: "text",
					text: JSON.stringify(weatherData, null, 2),
				},
			],
		};
	}
);

// Ejecutar el servidor
const transport = new StdioServerTransport();
await server.connect(transport);
