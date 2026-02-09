
// Importaciones necesarias de React y ReactDOM.
import React from 'react';
import ReactDOM from 'react-dom/client';
// Importa el componente principal de la aplicación.
import App from './App';

// Obtiene el elemento raíz del DOM donde se montará la aplicación de React.
const rootElement = document.getElementById('root');
// Si no se encuentra el elemento raíz, lanza un error para detener la ejecución.
if (!rootElement) {
  throw new Error("No se pudo encontrar el elemento raíz para montar la aplicación.");
}

// Crea el 'root' de la aplicación utilizando la nueva API de React 18.
const root = ReactDOM.createRoot(rootElement);

// Renderiza la aplicación dentro del 'root'.
// React.StrictMode es un componente que ayuda a detectar problemas potenciales en la aplicación.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
