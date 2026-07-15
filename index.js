// --- PARCHE DE COMPATIBILIDAD GLOBAL ---
import 'react-native-url-polyfill/auto';

// Asegurar que global exista para Hermes / Expo Router
if (typeof global === 'undefined') {
    window.global = window;
} else if (typeof global.globalThis === 'undefined') {
    global.globalThis = global;
}

import { registerRootComponent } from 'expo';
import { ExpoRoot } from 'expo-router';

export function App() {
    const ctx = require.context('./app');
    return <ExpoRoot context={ctx} />;
}

registerRootComponent(App);
