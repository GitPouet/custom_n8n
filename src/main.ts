import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { ensureMountNode } from './bootstrap/mount';
import './styles/tailwind.css';

const mountNode = ensureMountNode();

if (mountNode) {
  const app = createApp(App);
  const pinia = createPinia();

  app.use(pinia);
  app.mount(mountNode);
}
