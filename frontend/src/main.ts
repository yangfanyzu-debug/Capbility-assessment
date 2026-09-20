import { createApp } from "vue";
import App from "./App.vue";
import "./style.css";
import { focusTrap } from "./focusTrap";
createApp(App).directive("focus-trap", focusTrap).mount("#app");
