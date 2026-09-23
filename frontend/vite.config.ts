import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig(({ command, mode }) => {
  // 部署子路径由 .env.production 的 VITE_BASE 控制，
  // 也可用内联变量覆盖：VITE_BASE=/other/ npm run build
  const env = loadEnv(mode, ".", "VITE_");
  return {
    plugins: [vue()],
    base: env.VITE_BASE || (command === "build" ? "/capacity-assessment/" : "/"),
    build: {
      rollupOptions: {
        input: {
          index: decodeURIComponent(new URL("./index.html", import.meta.url).pathname),
          assessment: decodeURIComponent(new URL("./assessment.html", import.meta.url).pathname),
        },
      },
    },
    server: { proxy: { "/api": "http://127.0.0.1:8100" } },
  };
});
