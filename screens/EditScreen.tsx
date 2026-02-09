
// Importaciones de React, tipos, componentes y servicios.
import React, { useState, useEffect } from 'react';
import { VoucherData, FieldValue, StoredVoucher } from '../types';
import Button from '../components/Button';
import { saveVoucher, checkForDuplicate } from '../services/storageService';

// Define las propiedades que el componente EditScreen espera.
interface EditScreenProps {
  initialData: VoucherData; // Los datos extraídos por la IA para inicializar el formulario.
  images: string[]; // Las imágenes del vale para mostrarlas.
  onSave: () => void; // Callback que se ejecuta cuando el vale se guarda.
  onCancel: () => void; // Callback para cancelar la edición.
}

/**
 * Componente reutilizable para un campo de texto editable.
 * Resalta el campo si la confianza de la IA es baja.
 */
const EditableField: React.FC<{ label: string; field: FieldValue; onChange: (value: string) => void }> = ({ label, field, onChange }) => {
  // Considera baja confianza si es menor a 0.8 (80%).
  const lowConfidence = field.confidence < 0.8;
  return (
    <div className="sm:col-span-1">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        type="text"
        value={field.value}
        onChange={(e) => onChange(e.target.value)}
        // Aplica estilos condicionales si la confianza es baja.
        className={`mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm ${
          lowConfidence ? 'bg-orange-100 border-orange-400' : 'bg-white'
        }`}
      />
      {lowConfidence && <p className="mt-1 text-xs text-orange-600">Confianza baja ({Math.round(field.confidence * 100)}%)</p>}
    </div>
  );
};

// Mapeo de los nombres de campo (keys) a etiquetas legibles en español.
const fieldLabels: Record<keyof VoucherData, string> = {
    voucherType: 'Tipo de Vale',
    folio: 'Folio',
    fecha: 'Fecha',
    proveedor: 'Proveedor',
    clave: 'Clave',
    lote: 'Lote',
    caducidad: 'Caducidad',
    partida: 'Partida',
    fondoPresupuestal: 'Fondo Presupuestal',
    programa: 'Programa',
    entrada: 'Entrada',
    dependencia: 'Dependencia',
    cargo: 'Cargo',
    ordenDeSuministro: 'Orden de Suministro',
    remision: 'Remisión',
    descripcionPresentacion: 'Descripción/Presentación',
    envase: 'Envase',
    fechaSello: 'Fecha Sello',
    unidadCargo: 'Unidad Cargo',
    numTraspaso: 'Num. Traspaso',
    descargo: 'Descargo',
    articulo: 'Artículo',
    unidadDeMedida: 'Unidad de Medida',
    cantidadSolicitada: 'Cant. Solicitada',
    cantidadSurtida: 'Cant. Surtida',
    cantidadRecibida: 'Cant. Recibida',
    cantidadPedido: 'Cant. Pedido',
    factura: 'Factura',
    movimientoSAP: 'Movimiento SAP',
};

/**
 * Pantalla para validar y editar los datos extraídos por la IA.
 */
const EditScreen: React.FC<EditScreenProps> = ({ initialData, images, onSave, onCancel }) => {
  // Estado para los datos del formulario, inicializado con los datos de la IA.
  const [data, setData] = useState<VoucherData>(initialData);
  // Estado para indicar si el vale actual es un duplicado de uno ya guardado.
  const [isDuplicate, setIsDuplicate] = useState(false);
  // Estado para mostrar notificaciones (ej. "Guardado con éxito").
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Efecto que se ejecuta cuando cambian los datos iniciales.
  useEffect(() => {
    setData(initialData);
    setIsDuplicate(checkForDuplicate(initialData)); // Comprueba si es duplicado al cargar.
  }, [initialData]);

  /**
   * Manejador para actualizar el valor de un campo en el estado.
   * @param fieldName - El nombre del campo a actualizar.
   * @param value - El nuevo valor del campo.
   */
  const handleFieldChange = (fieldName: keyof VoucherData, value: string) => {
    setData(prevData => {
      const field = prevData[fieldName] as FieldValue;
      const updatedData = {
        ...prevData,
        // Al editar manualmente, la confianza se establece en 1.0 (100%).
        [fieldName]: { ...field, value, confidence: 1.0 },
      };
      // Vuelve a comprobar si es un duplicado con los nuevos datos.
      setIsDuplicate(checkForDuplicate(updatedData));
      return updatedData;
    });
  };
  
  /**
   * Manejador para el clic en el botón de guardar.
   */
  const handleSaveClick = () => {
    // No permite guardar si es un duplicado.
    if(isDuplicate) {
        setShowNotification('Error: Este vale parece ser un duplicado.');
        setTimeout(() => setShowNotification(null), 3000);
        return;
    }
    // Crea un nuevo objeto de vale para almacenar.
    const newVoucher: StoredVoucher = {
      id: `voucher_${Date.now()}`, // ID simple basado en la fecha actual.
      data,
      images,
      savedAt: new Date().toISOString(),
    };
    saveVoucher(newVoucher); // Llama al servicio para guardar en localStorage.
    setShowNotification('¡Vale guardado correctamente!');
    // Después de 1.5 segundos, oculta la notificación y llama al callback onSave.
    setTimeout(() => {
        setShowNotification(null);
        onSave();
    }, 1500);
  };
  
  /**
   * Función para renderizar una lista de campos editables.
   * @param fieldNames - Un array con los nombres de los campos a renderizar.
   */
  const renderFields = (fieldNames: (keyof VoucherData)[]) => {
    return fieldNames.map(fieldName => {
      const field = data[fieldName];
      if (!field) return null; // No renderiza nada si el campo no existe en los datos.
      const label = fieldLabels[fieldName] || fieldName; // Usa la etiqueta del mapa o el nombre del campo.
      return <EditableField key={fieldName} label={label} field={field as FieldValue} onChange={(value) => handleFieldChange(fieldName, value)} />
    });
  };
  
  // Define las listas de campos para cada sección.
  const commonFields: (keyof VoucherData)[] = ['folio', 'fecha', 'proveedor', 'clave', 'lote', 'caducidad', 'partida', 'fondoPresupuestal', 'programa', 'entrada'];
  const type1Fields: (keyof VoucherData)[] = ['dependencia', 'cargo', 'ordenDeSuministro', 'remision', 'descripcionPresentacion', 'envase', 'fechaSello'];
  const type2Fields: (keyof VoucherData)[] = ['unidadCargo', 'numTraspaso', 'descargo', 'articulo', 'unidadDeMedida', 'cantidadSolicitada', 'cantidadSurtida', 'cantidadRecibida', 'cantidadPedido', 'factura', 'movimientoSAP'];

  const voucherType = data.voucherType?.value;

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg max-w-4xl mx-auto pb-20 md:pb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Validar y Editar Vale</h2>
      
      {/* Muestra una advertencia si es un duplicado. */}
      {isDuplicate && (
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-100" role="alert">
          <span className="font-medium">¡Advertencia!</span> Ya existe un vale con el mismo Folio, Fecha, Partida, Lote y Caducidad.
        </div>
      )}

      {/* Muestra notificaciones flotantes. */}
      {showNotification && (
          <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg text-white ${isDuplicate || showNotification.startsWith('Error') ? 'bg-danger' : 'bg-success'}`}>
              {showNotification}
          </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Columna para la imagen del vale */}
        <div className="md:col-span-1">
            {images.length > 0 && <img src={images[0]} alt="Voucher" className="rounded-md w-full" />}
        </div>
        {/* Columna para los campos del formulario */}
        <div className="md:col-span-3 space-y-6">
            <div className="p-4 border rounded-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Tipo de Vale</h3>
                <p className="text-xl font-bold text-primary">{voucherType || 'No detectado'}</p>
            </div>
            
            <div className="p-4 border rounded-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Campos Comunes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{renderFields(commonFields)}</div>
            </div>

            {/* Renderiza campos específicos según el tipo de vale detectado. */}
            {voucherType === 'Tipo 1' && (
                <div className="p-4 border rounded-md">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Campos Específicos Tipo 1</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{renderFields(type1Fields)}</div>
                </div>
            )}
            {voucherType === 'Tipo 2' && (
                <div className="p-4 border rounded-md">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">Campos Específicos Tipo 2</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{renderFields(type2Fields)}</div>
                </div>
            )}
        </div>
      </div>
      
      {/* Botones de acción */}
      <div className="mt-8 flex justify-end space-x-4">
        <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button variant="success" onClick={handleSaveClick} disabled={isDuplicate}>Guardar Vale</Button>
      </div>
    </div>
  );
};

export default EditScreen;
