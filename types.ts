
/**
 * Define los posibles estados (pantallas) de la aplicación.
 * Se utiliza para controlar la navegación y qué componente renderizar.
 */
export enum AppState {
  CAPTURE = 'CAPTURE',      // Pantalla para capturar/subir imágenes.
  EDIT = 'EDIT',            // Pantalla para editar los datos extraídos.
  HISTORY = 'HISTORY',      // Pantalla para ver el historial de vales guardados.
  MANUAL_ENTRY = 'MANUAL_ENTRY', // Pantalla para la entrada manual de datos.
}

/**
 * Interfaz para un campo de datos extraído.
 * Incluye el valor del texto y la confianza de la IA en la extracción.
 */
export interface FieldValue {
  value: string;      // El valor de texto extraído.
  confidence: number; // La puntuación de confianza (0.0 a 1.0).
}

/**
 * Interfaz que define la estructura de datos completa de un vale.
 * Contiene todos los campos posibles que la IA puede extraer.
 */
export interface VoucherData {
  // Campo especial para clasificar el tipo de vale.
  voucherType: { value: 'Tipo 1' | 'Tipo 2' | ''; confidence: number };
  
  // Campos comunes a ambos tipos de vales.
  folio: FieldValue;
  fecha: FieldValue;
  proveedor: FieldValue;
  clave: FieldValue;
  lote: FieldValue;
  caducidad: FieldValue;
  partida: FieldValue;
  fondoPresupuestal: FieldValue;
  programa: FieldValue;
  entrada: FieldValue;

  // Campos específicos del "Vale 1" (opcionales).
  dependencia?: FieldValue;
  cargo?: FieldValue;
  ordenDeSuministro?: FieldValue;
  remision?: FieldValue;
  descripcionPresentacion?: FieldValue;
  envase?: FieldValue;
  fechaSello?: FieldValue;

  // Campos específicos del "Vale 2" (opcionales).
  unidadCargo?: FieldValue;
  numTraspaso?: FieldValue;
  descargo?: FieldValue;
  articulo?: FieldValue;
  unidadDeMedida?: FieldValue;
  cantidadSolicitada?: FieldValue;
  cantidadSurtida?: FieldValue;
  cantidadRecibida?: FieldValue;
  cantidadPedido?: FieldValue;
  factura?: FieldValue;
  movimientoSAP?: FieldValue;
}

/**
 * Interfaz para un vale almacenado en el dispositivo.
 * Incluye un ID único, los datos del vale, las imágenes asociadas y la fecha de guardado.
 */
export interface StoredVoucher {
  id: string;             // Identificador único para el vale guardado.
  data: VoucherData;      // Los datos estructurados del vale.
  images: string[];       // Array de imágenes en formato base64.
  savedAt: string;        // Fecha y hora de guardado en formato ISO.
}
