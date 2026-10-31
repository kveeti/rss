import devtools from "solid-devtools/vite";
import { defineConfig, loadEnv } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import solidPlugin from "vite-plugin-solid";

export default defineConfig(({ mode }) => ({
	plugins: [
		devtools(),
		solidPlugin(),
		VitePWA({
			registerType: "prompt",
			injectRegister: "script-defer",
			devOptions: {
				enabled: true,
			},

			workbox: {
				globPatterns: ["**/*.{js,html,css,ico,png,svg,woff,woff2,ttf,eot}"],
			},
		}),
	],
	build: {
		target: "esnext",
	},
	clearScreen: false,
	server: {
		port: 3000,
		proxy: {
			"/api": loadEnv(mode, ".", "").DEV_BACKEND_URL || "http://localhost:8000",
		},
	},
	preview: { port: 3000 },
}));
