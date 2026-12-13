import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "blog",
		compatibilityDate: "2026-04-27",
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "@astrojs/cloudflare/entrypoints/server",
		env: {
			SESSION: bindings.kv({ id: "365db60de2ab4d55a5e0e3264ec64500" }),
		},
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