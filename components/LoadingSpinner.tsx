
// Importación de React.
import React from 'react';

/**
 * Un componente simple y reutilizable que muestra un spinner de carga.
 * Se utiliza para indicar al usuario que una operación está en proceso.
 */
const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex justify-center items-center">
      {/* El div giratorio que crea el efecto visual del spinner. */}
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
    </div>
  );
};

export default LoadingSpinner;
