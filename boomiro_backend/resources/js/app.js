import '../css/app.css';
import './bootstrap';

import.meta.glob([
    '../assets/images/**',
    '../assets/fonts/**',
    '../assets/files/**',
]);
import Alpine from 'alpinejs'

window.Alpine = Alpine

Alpine.start()
