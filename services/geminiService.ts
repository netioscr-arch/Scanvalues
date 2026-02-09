
// Importaciones necesarias desde la biblioteca de @google/genai y los tipos de la aplicación.
import { GoogleGenAI, Type } from "@google/genai";
import { VoucherData } from '../types';

// Inicializa el cliente de la API de Google GenAI con la clave de API.
// Según las directrices, se asume que process.env.API_KEY está configurado y es válido.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define un esquema base reutilizable para los campos del vale.
// Cada campo tendrá un 'value' (string) y una 'confidence' (number).
const baseFieldSchema = {
  type: Type.OBJECT,
  properties: {
    value: { type: Type.STRING, description: 'El valor de texto extraído para el campo.' },
    confidence: { type: Type.NUMBER, description: 'La puntuación de confianza de 0.0 a 1.0.' },
  },
  required: ['value', 'confidence']
};

// Define el esquema JSON completo que se espera como respuesta de la IA.
// Esto fuerza a la IA a devolver los datos en una estructura predecible.
const voucherSchema = {
  type: Type.OBJECT,
  properties: {
    voucherType: { 
      type: Type.OBJECT,
      properties: {
        value: { type: Type.STRING, enum: ['Tipo 1', 'Tipo 2'], description: "Clasificar como 'Tipo 1' o 'Tipo 2'." },
        confidence: { type: Type.NUMBER },
      },
      required: ['value', 'confidence']
    },
    // Se asigna el esquema base a cada uno de los campos del vale.
    // Campos Comunes
    folio: baseFieldSchema,
    fecha: baseFieldSchema,
    proveedor: baseFieldSchema,
    clave: baseFieldSchema,
    lote: baseFieldSchema,
    caducidad: baseFieldSchema,
    partida: baseFieldSchema,
    fondoPresupuestal: baseFieldSchema,
    programa: baseFieldSchema,
    entrada: baseFieldSchema,

    // Campos del Vale 1
    dependencia: baseFieldSchema,
    cargo: baseFieldSchema,
    ordenDeSuministro: baseFieldSchema,
    remision: baseFieldSchema,
    descripcionPresentacion: baseFieldSchema,
    envase: baseFieldSchema,
    fechaSello: baseFieldSchema,

    // Campos del Vale 2
    unidadCargo: baseFieldSchema,
    numTraspaso: baseFieldSchema,
    descargo: baseFieldSchema,
    articulo: baseFieldSchema,
    unidadDeMedida: baseFieldSchema,
    cantidadSolicitada: baseFieldSchema,
    cantidadSurtida: baseFieldSchema,
    cantidadRecibida: baseFieldSchema,
    cantidadPedido: baseFieldSchema,
    factura: baseFieldSchema,
    movimientoSAP: baseFieldSchema,
  },
  // Define los campos que son obligatorios en la respuesta.
  required: [
    'voucherType', 'folio', 'fecha', 'proveedor', 'clave', 'lote', 'caducidad', 'partida', 'fondoPresupuestal', 'programa', 'entrada'
  ]
};

/**
 * Función asíncrona para extraer los datos de un vale a partir de imágenes en formato Data URL.
 * @param imageDataUrls - Un array de strings que representan las imágenes en formato Data URL.
 * @returns Una promesa que se resuelve con los datos del vale extraídos (VoucherData).
 */
export async function extractVoucherData(imageDataUrls: string[]): Promise<VoucherData> {
  // Mapea las Data URLs a objetos que la API de Gemini puede entender.
  const imageParts = imageDataUrls.map(imageDataUrl => {
    // Separa la cabecera (MIME type) del contenido en base64.
    const parts = imageDataUrl.split(',');
    const data = parts.length > 1 ? parts[1] : parts[0];
    const header = parts.length > 1 ? parts[0] : '';
    // Extrae el MIME type de la cabecera, o usa 'image/jpeg' por defecto.
    const mimeType = header.match(/:(.*?);/)?.[1] ?? 'image/jpeg';

    return {
      inlineData: {
        mimeType,
        data,
      },
    };
  });

  // El prompt (instrucción) que se le da a la IA, en español.
  const prompt = `Analiza la(s) imagen(es) del vale adjunto. Primero, clasifica el vale como 'Tipo 1' o 'Tipo 2' según su estructura y campos. Luego, extrae toda la información disponible en el esquema JSON proporcionado. Para cada campo, proporciona el texto extraído como 'value' y tu nivel de confianza de 0.0 a 1.0 como 'confidence'. Si un campo no está presente para el tipo de vale detectado, proporciona una cadena vacía para 'value' y una confianza de 0.0.`;

  // Llama a la API de Gemini para generar contenido.
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview', // Modelo de IA a utilizar.
    contents: { parts: [...imageParts, { text: prompt }] }, // Contenido: imágenes y el prompt de texto.
    config: {
      responseMimeType: "application/json", // Se espera una respuesta en formato JSON.
      responseSchema: voucherSchema, // Se aplica el esquema definido para forzar la estructura.
    },
  });

  // Extrae el texto de la respuesta.
  const text = response.text;
  if (!text) {
    throw new Error('La API no devolvió ninguna respuesta de texto.');
  }

  try {
    // Intenta parsear el texto de la respuesta como JSON.
    const parsedJson = JSON.parse(text);
    return parsedJson as VoucherData; // Devuelve el objeto JSON como tipo VoucherData.
  } catch (e) {
    console.error("Fallo al parsear el JSON de la respuesta de Gemini:", text);
    throw new Error("Respuesta JSON inválida de la IA.");
  }
}
