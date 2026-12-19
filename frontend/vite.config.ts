import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig(({ command, mode }) => {
  // 部署子路径由 .env.production 的 VITE_BASE 控制，
  // 也可用内联变量覆盖：VITE_BASE=/other/ npm run build
  const env = loadEnv(mode, ".", "VITE_");
  return {
    plugins: [vue()],
    base: env.VITE_BASE || (command === "build" ? "/capacity-assessment/" : "/"),
    server: {
      proxy: {
        "/api": "http://127.0.0.1:8100",
        // 报告管理后端（ruoyi-cloud-ops 网关），可用 VITE_REPORT_PROXY_TARGET 覆盖
        "/report-management-api": {
          target: env.VITE_REPORT_PROXY_TARGET || "http://127.0.0.1:8081",
          changeOrigin: true,
        },
        // 画像 / 配置中心代理接口（/proxy/profile_center/*、/proxy/capacity_manager/*）
        "/proxy": {
          target: env.VITE_PROXY_TARGET || "http://127.0.0.1:8080",
          changeOrigin: true,
        },
      },
    },
  };
});
