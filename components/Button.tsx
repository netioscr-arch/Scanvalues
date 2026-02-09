
// Importación de React.
import React from 'react';

// Define las propiedades que el componente Button puede recibir.
// Extiende las propiedades estándar de un botón HTML.
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode; // Contenido del botón (texto, iconos, etc.).
  variant?: 'primary' | 'secondary' | 'danger' | 'success'; // Estilos visuales del botón.
  className?: string; // Clases CSS adicionales para personalizar.
  isLoading?: boolean; // Si es true, muestra un spinner y deshabilita el botón.
}

/**
 * Componente de botón genérico y reutilizable con diferentes variantes de estilo y estado de carga.
 */
const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary', // Variante por defecto.
  className = '',
  isLoading = false,
  ...props // Resto de las propiedades del botón (onClick, etc.).
}) => {
  // Clases base aplicadas a todos los botones.
  const baseClasses =
    'inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200';

  // Clases específicas para cada variante de estilo.
  const variantClasses = {
    primary: 'text-white bg-primary hover:bg-blue-800 focus:ring-blue-500',
    secondary: 'text-primary bg-blue-100 hover:bg-blue-200 focus:ring-blue-500',
    danger: 'text-white bg-danger hover:bg-red-700 focus:ring-red-500',
    success: 'text-white bg-success hover:bg-green-700 focus:ring-green-500',
  };

  return (
    <button
      // Combina todas las clases CSS.
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      // El botón se deshabilita si está en estado de carga o si la propiedad `disabled` es true.
      disabled={isLoading || props.disabled}
      {...props}
    >
      {/* Muestra un icono de spinner si isLoading es true. */}
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : null}
      {/* Renderiza el contenido del botón. */}
      {children}
    </button>
  );
};

export default Button;
