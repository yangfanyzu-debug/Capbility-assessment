import { createApp } from "vue";
import ElementPlus from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/dist/index.css";
import "./governance/system-profile/profile-theme.css";
import "./governance/report-management/report-theme.css";
import App from "./App.vue";
import "./style.css";
import { focusTrap } from "./focusTrap";
createApp(App)
  .use(ElementPlus, { locale: zhCn })
  .directive("focus-trap", focusTrap)
  .mount("#app");
