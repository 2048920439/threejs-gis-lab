import { createApp } from 'vue';
import App from './app.vue';
import { router } from './router';
import './styles/main.scss';

createApp(App).use(router).mount('#app');
