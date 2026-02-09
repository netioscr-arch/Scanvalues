
// Importaciones de React, tipos, servicios y componentes de iconos.
import React, { useState, useEffect, useCallback } from 'react';
import { StoredVoucher } from '../types';
import { getVouchers, deleteVoucher } from '../services/storageService';
import { TrashIcon, PencilSquareIcon } from '../components/icons';

// Define las propiedades que el componente HistoryScreen espera.
interface HistoryScreenProps {
  onViewVoucher: (voucher: StoredVoucher) => void; // Callback para ver/editar un vale seleccionado.
}

/**
 * Pantalla que muestra una lista de todos los vales guardados.
 * Permite al usuario ver los detalles de un vale o eliminarlo.
 */
const HistoryScreen: React.FC<HistoryScreenProps> = ({ onViewVoucher }) => {
  // Estado para almacenar la lista de vales recuperados del almacenamiento local.
  const [vouchers, setVouchers] = useState<StoredVoucher[]>([]);

  // Función para cargar los vales desde el servicio de almacenamiento.
  // useCallback se usa para evitar que esta función se recree en cada renderizado.
  const loadVouchers = useCallback(() => {
    setVouchers(getVouchers());
  }, []);

  // useEffect se ejecuta cuando el componente se monta por primera vez.
  // Llama a loadVouchers para poblar la lista.
  useEffect(() => {
    loadVouchers();
  }, [loadVouchers]);

  /**
   * Manejador para eliminar un vale.
   * @param voucherId - El ID del vale a eliminar.
   */
  const handleDelete = (voucherId: string) => {
    // Pide confirmación al usuario antes de eliminar.
    if (window.confirm('¿Estás seguro de que quieres eliminar este vale?')) {
      deleteVoucher(voucherId); // Llama al servicio para eliminarlo.
      loadVouchers(); // Recarga la lista de vales para reflejar el cambio.
    }
  };

  // Si no hay vales guardados, muestra un mensaje informativo.
  if (vouchers.length === 0) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-bold text-gray-800">No Hay Vales Guardados</h2>
        <p className="mt-2 text-gray-600">Tus vales guardados aparecerán aquí.</p>
      </div>
    );
  }

  // Renderiza la lista de vales.
  return (
    <div className="bg-white p-6 rounded-lg shadow-lg max-w-6xl mx-auto pb-20 md:pb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Vales Guardados</h2>
      <div className="space-y-4">
        {vouchers.map(voucher => (
          <div key={voucher.id} className="p-4 border rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between hover:bg-gray-50 transition-colors">
            {/* Sección de información del vale */}
            <div className="flex items-center mb-4 md:mb-0">
                {/* Muestra la miniatura de la primera imagen del vale. */}
                <img src={voucher.images[0]} alt="Voucher thumbnail" className="h-16 w-16 rounded-md object-cover hidden sm:block" />
                <div className="sm:ml-4">
                    <p className="font-semibold text-lg text-primary">Folio: {voucher.data.folio.value || 'N/A'}</p>
                    <p className="text-sm text-gray-600">Fecha: {voucher.data.fecha.value || 'N/A'}</p>
                    <p className="text-sm text-gray-500">Guardado: {new Date(voucher.savedAt).toLocaleString()}</p>
                </div>
            </div>
            {/* Sección de botones de acción */}
            <div className="flex items-center space-x-2 self-end md:self-auto">
                <button onClick={() => onViewVoucher(voucher)} className="p-2 text-gray-500 hover:text-primary hover:bg-gray-100 rounded-full transition-colors" aria-label="Editar">
                    <PencilSquareIcon className="h-5 w-5"/>
                </button>
                <button onClick={() => handleDelete(voucher.id)} className="p-2 text-gray-500 hover:text-danger hover:bg-red-50 rounded-full transition-colors" aria-label="Eliminar">
                    <TrashIcon className="h-5 w-5"/>
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryScreen;
