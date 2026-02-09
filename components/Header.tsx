
// Importaciones de React, tipos y componentes de iconos.
import React from 'react';
import { AppState } from '../types';
import { CameraIcon, DocumentTextIcon, ListBulletIcon, DocumentPlusIcon } from './icons';

// Define las propiedades que espera el componente Header.
interface HeaderProps {
  currentAppSate: AppState; // El estado actual de la aplicación para resaltar el item activo.
  setAppState: (state: AppState) => void; // Función para cambiar el estado de la aplicación.
}

/**
 * Componente de la cabecera y la barra de navegación.
 * Muestra el título de la aplicación y los botones para navegar entre las diferentes pantallas.
 */
const Header: React.FC<HeaderProps> = ({ currentAppSate, setAppState }) => {
  // Define los items de navegación con su estado asociado, etiqueta e icono.
  const navItems = [
    { state: AppState.CAPTURE, label: 'Capturar', icon: <CameraIcon /> },
    { state: AppState.MANUAL_ENTRY, label: 'Entrada Manual', icon: <DocumentPlusIcon /> },
    { state: AppState.HISTORY, label: 'Historial', icon: <ListBulletIcon /> },
  ];

  return (
    <header className="bg-primary shadow-md sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo y Título de la Aplicación */}
          <div className="flex items-center">
            <DocumentTextIcon className="h-8 w-8 text-accent" />
            <h1 className="text-xl font-bold text-white ml-2">ScanValue Pro</h1>
          </div>
          {/* Navegación para pantallas de escritorio (md y superior) */}
          <nav className="hidden md:flex items-center space-x-4">
            {navItems.map((item) => (
              <button
                key={item.state}
                onClick={() => setAppState(item.state)}
                // Aplica estilos diferentes si el item de navegación está activo.
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                  currentAppSate === item.state
                    ? 'bg-accent text-primary' // Estilo activo
                    : 'text-white hover:bg-secondary' // Estilo inactivo
                }`}
              >
                {/* Clona el icono para poder añadirle clases CSS. */}
                {React.cloneElement(item.icon, { className: 'h-5 w-5 mr-2' })}
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </div>
      {/* Navegación para dispositivos móviles (inferior, fija) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around">
        {navItems.map((item) => (
          <button
            key={item.state}
            onClick={() => setAppState(item.state)}
            className={`flex flex-col items-center justify-center w-full py-2 text-xs transition-colors duration-200 ${
              currentAppSate === item.state
                ? 'text-primary' // Estilo activo
                : 'text-gray-500 hover:text-primary' // Estilo inactivo
            }`}
          >
            {React.cloneElement(item.icon, { className: 'h-6 w-6 mb-1' })}
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
};

export default Header;
