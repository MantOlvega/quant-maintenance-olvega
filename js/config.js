// =====================================================================
//  CONFIGURACIÓN — Quant Maintenance - Olvega
//  Pegar aquí los datos de "firebaseConfig" que da la consola de Firebase
//  (Configuración del proyecto > General > Tus apps > Configuración del SDK).
// =====================================================================
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDg89h6tlrdvYypJYzciQWIPa_hut_Q0rc",
  authDomain: "quant-maintenance-olvega.firebaseapp.com",
  projectId: "quant-maintenance-olvega",
  storageBucket: "quant-maintenance-olvega.firebasestorage.app",
  messagingSenderId: "753270307781",
  appId: "1:753270307781:web:8d5f71c0d1a35cfef8a9ac",
};

// Los usuarios entran con un nombre de usuario corto (ej. "jlumbreras").
// Internamente Firebase necesita un correo: se forma como usuario@DOMINIO.
// No es un correo real y no recibe mensajes. NO cambiar una vez creados usuarios.
export const DOMINIO_USUARIOS = 'olvega-quant.app';

export const APP_NOMBRE = 'Quant Maintenance - Olvega';
export const APP_VERSION = '1.0.0';
