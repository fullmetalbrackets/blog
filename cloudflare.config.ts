import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "blog",
		compatibilityDate: "2026-04-27",
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "@astrojs/cloudflare/entrypoints/server",
		observability: {
			logs: {
				enabled: true,
				invocationLogs: true,
			},
			traces: {
				enabled: true,
			},
		},
		assets: {
			htmlHandling: "drop-trailing-slash",
		},
	},
});
