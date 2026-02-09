
// Importaciones de React, tipos, componentes y servicios.
import React, { useState } from 'react';
import { VoucherData, FieldValue, StoredVoucher } from '../types';
import Button from '../components/Button';
import { saveVoucher, checkForDuplicate } from '../services/storageService';

// Define las propiedades que el componente espera.
interface ManualEntryScreenProps {
  onSave: () => void; // Callback para ejecutar después de guardar.
}

// Función auxiliar para crear un objeto FieldValue vacío con confianza máxima.
const createEmptyField = (): FieldValue => ({ value: '', confidence: 1.0 });

// Función para crear un objeto VoucherData completamente vacío.
const createEmptyVoucherData = (): VoucherData => ({
  voucherType: { value: '', confidence: 1.0 },
  folio: createEmptyField(),
  fecha: createEmptyField(),
  proveedor: createEmptyField(),
  clave: createEmptyField(),
  lote: createEmptyField(),
  caducidad: createEmptyField(),
  partida: createEmptyField(),
  fondoPresupuestal: createEmptyField(),
  programa: createEmptyField(),
  entrada: createEmptyField(),
});

// Mapeo de los nombres de campo a etiquetas legibles en español.
const fieldDefinitions = {
  common: [
    { key: 'folio', label: 'Folio' }, { key: 'fecha', label: 'Fecha' }, { key: 'proveedor', label: 'Proveedor' }, { key: 'clave', label: 'Clave' }, { key: 'lote', label: 'Lote' }, { key: 'caducidad', label: 'Caducidad' }, { key: 'partida', label: 'Partida' }, { key: 'fondoPresupuestal', label: 'Fondo Presupuestal' }, { key: 'programa', label: 'Programa' }, { key: 'entrada', label: 'Entrada' }
  ],
  type1: [
    { key: 'dependencia', label: 'Dependencia' }, { key: 'cargo', label: 'Cargo' }, { key: 'ordenDeSuministro', label: 'Orden de Suministro' }, { key: 'remision', label: 'Remisión' }, { key: 'descripcionPresentacion', label: 'Descripción/Presentación' }, { key: 'envase', label: 'Envase' }, { key: 'fechaSello', label: 'Fecha Sello' }
  ],
  type2: [
    { key: 'unidadCargo', label: 'Unidad Cargo' }, { key: 'numTraspaso', label: 'Num. Traspaso' }, { key: 'descargo', label: 'Descargo' }, { key: 'articulo', label: 'Artículo' }, { key: 'unidadDeMedida', label: 'Unidad de Medida' }, { key: 'cantidadSolicitada', label: 'Cant. Solicitada' }, { key: 'cantidadSurtida', label: 'Cant. Surtida' }, { key: 'cantidadRecibida', label: 'Cant. Recibida' }, { key: 'cantidadPedido', label: 'Cant. Pedido' }, { key: 'factura', label: 'Factura' }, { key: 'movimientoSAP', label: 'Movimiento SAP' }
  ]
};

/**
 * Pantalla que proporciona un formulario para introducir manualmente los datos de un vale.
 */
const ManualEntryScreen: React.FC<ManualEntryScreenProps> = ({ onSave }) => {
  // Estado para los datos del formulario, inicializado como un vale vacío.
  const [data, setData] = useState<VoucherData>(createEmptyVoucherData());
  // Estado para el tipo de vale seleccionado, que controla qué campos específicos se muestran.
  const [voucherType, setVoucherType] = useState<'Tipo 1' | 'Tipo 2' | ''>('');
  // Estado para indicar si el vale es un duplicado.
  const [isDuplicate, setIsDuplicate] = useState(false);
  // Estado para mostrar notificaciones.
  const [showNotification, setShowNotification] = useState<string | null>(null);

  /**
   * Manejador para actualizar un campo del formulario.
   */
  const handleFieldChange = (fieldName: keyof VoucherData, value: string) => {
    setData(prevData => {
      const updatedData = {
        ...prevData,
        [fieldName]: { value, confidence: 1.0 }, // La confianza es 1.0 porque es entrada manual.
      };
      setIsDuplicate(checkForDuplicate(updatedData)); // Comprueba si es duplicado en cada cambio.
      return updatedData;
    });
  };

  /**
   * Manejador para el cambio en el selector de tipo de vale.
   */
  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value as 'Tipo 1' | 'Tipo 2' | '';
    setVoucherType(newType);
    setData(prev => ({...prev, voucherType: {value: newType, confidence: 1.0}}));
  };
  
  /**
   * Manejador para guardar el vale introducido manualmente.
   */
  const handleSaveClick = () => {
    if (isDuplicate) {
      setShowNotification('Error: Este vale parece ser un duplicado.');
      setTimeout(() => setShowNotification(null), 3000);
      return;
    }
    const newVoucher: StoredVoucher = {
      id: `voucher_${Date.now()}`,
      data,
      images: [], // No hay imágenes en la entrada manual.
      savedAt: new Date().toISOString(),
    };
    saveVoucher(newVoucher);
    setShowNotification('¡Vale guardado correctamente!');
    setTimeout(() => {
      setShowNotification(null);
      onSave(); // Llama al callback onSave para resetear la app.
    }, 1500);
  };

  /**
   * Función para renderizar un campo de entrada de texto.
   * @param fieldName - El nombre de la propiedad en el objeto de datos.
   * @param label - La etiqueta a mostrar para el campo.
   */
  const renderField = (fieldName: keyof VoucherData, label: string) => (
    <div className="sm:col-span-1">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        type="text"
        value={(data[fieldName] as FieldValue)?.value || ''}
        onChange={(e) => handleFieldChange(fieldName, e.target.value)}
        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
      />
    </div>
  );

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg max-w-4xl mx-auto pb-20 md:pb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Entrada Manual de Vale</h2>

      {/* Muestra advertencia de duplicado */}
      {isDuplicate && (
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-100" role="alert">
          <span className="font-medium">¡Advertencia!</span> Ya existe un vale con los mismos campos clave.
        </div>
      )}
      {/* Muestra notificaciones flotantes */}
      {showNotification && (
          <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg text-white ${isDuplicate || showNotification.startsWith('Error') ? 'bg-danger' : 'bg-success'}`}>
              {showNotification}
          </div>
      )}
      
      <div className="space-y-6">
        <div className="p-4 border rounded-md">
            <label className="block text-sm font-medium text-gray-700">Tipo de Vale</label>
            <select
                value={voucherType}
                onChange={handleTypeChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
            >
                <option value="">Seleccionar Tipo</option>
                <option value="Tipo 1">Tipo 1</option>
                <option value="Tipo 2">Tipo 2</option>
            </select>
        </div>

        <div className="p-4 border rounded-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Campos Comunes</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {fieldDefinitions.common.map(f => renderField(f.key as keyof VoucherData, f.label))}
            </div>
        </div>
        
        {/* Renderizado condicional de campos específicos */}
        {voucherType === 'Tipo 1' && (
            <div className="p-4 border rounded-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Campos de Tipo 1</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {fieldDefinitions.type1.map(f => renderField(f.key as keyof VoucherData, f.label))}
                </div>
            </div>
        )}

        {voucherType === 'Tipo 2' && (
            <div className="p-4 border rounded-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Campos de Tipo 2</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {fieldDefinitions.type2.map(f => renderField(f.key as keyof VoucherData, f.label))}
                </div>
            </div>
        )}
      </div>

      <div className="mt-8 flex justify-end">
        <Button variant="success" onClick={handleSaveClick} disabled={isDuplicate}>Guardar Entrada Manual</Button>
      </div>
    </div>
  );
};

export default ManualEntryScreen;
