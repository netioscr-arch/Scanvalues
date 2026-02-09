
// Importaciones de React y componentes.
import React, { useState, useRef } from 'react';
import Button from '../components/Button';
import { CameraIcon } from '../components/icons';

// Define las propiedades que espera el componente CaptureScreen.
interface CaptureScreenProps {
  onImagesCaptured: (images: string[]) => void; // Callback para pasar las imágenes capturadas al componente padre.
  error: string | null; // Mensaje de error a mostrar, si lo hay.
  clearError: () => void; // Función para limpiar el mensaje de error.
}

/**
 * Convierte un objeto File a una cadena de texto en formato Data URL (base64).
 * @param file - El archivo a convertir.
 * @returns Una promesa que se resuelve con la cadena Data URL.
 */
const fileToDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file); // Lee el archivo como Data URL.
    reader.onload = () => resolve(reader.result as string); // Resuelve la promesa con el resultado.
    reader.onerror = (error) => reject(error); // Rechaza la promesa en caso de error.
  });
};

/**
 * Pantalla principal para capturar o subir imágenes de los vales.
 */
const CaptureScreen: React.FC<CaptureScreenProps> = ({ onImagesCaptured, error, clearError }) => {
  // Estado para las previsualizaciones de imágenes (URLs de objeto).
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  // Estado para los archivos de imagen reales (objetos File).
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  // Referencia al input de tipo 'file' para poder activarlo programáticamente.
  const fileInputRef = useRef<HTMLInputElement>(null);

  /**
   * Manejador para el evento 'change' del input de archivos.
   * Se activa cuando el usuario selecciona uno o más archivos.
   */
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      clearError(); // Limpia cualquier error previo.
      const filesArray: File[] = Array.from(event.target.files);
      const newImageFiles = [...imageFiles, ...filesArray];
      setImageFiles(newImageFiles); // Añade los nuevos archivos al estado.

      // Crea URLs de objeto para las previsualizaciones y las añade al estado.
      const newImagePreviews = filesArray.map(file => URL.createObjectURL(file));
      setImagePreviews(prev => [...prev, ...newImagePreviews]);
    }
  };

  /**
   * Manejador para el clic en el botón de procesar.
   * Convierte los archivos a Data URL y los envía al componente padre.
   */
  const handleProcessClick = async () => {
    if (imageFiles.length > 0) {
      const dataURLImages = await Promise.all(imageFiles.map(fileToDataURL));
      onImagesCaptured(dataURLImages);
    }
  };

  /**
   * Elimina una imagen de la lista de previsualización y de archivos.
   * @param indexToRemove - El índice de la imagen a eliminar.
   */
  const removeImage = (indexToRemove: number) => {
    setImagePreviews(previews => previews.filter((_, index) => index !== indexToRemove));
    setImageFiles(files => files.filter((_, index) => index !== indexToRemove));
  };
  
  /**
   * Simula un clic en el input de archivo oculto para abrir el selector de archivos.
   */
  const handleCaptureClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="text-center pb-16 md:pb-0">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-2xl mx-auto">
        <CameraIcon className="mx-auto h-24 w-24 text-primary" />
        <h2 className="mt-4 text-2xl font-bold text-gray-800">Escanear Vale</h2>
        <p className="mt-2 text-gray-600">
          Captura una foto clara y bien iluminada del vale. Puedes añadir varias páginas antes de procesar.
        </p>
        
        {/* Muestra un mensaje de error si existe. */}
        {error && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
            {error}
          </div>
        )}

        <div className="mt-8 space-y-4 sm:space-y-0 sm:flex sm:flex-col sm:items-center sm:space-x-0">
          <Button onClick={handleCaptureClick} className="w-full sm:w-auto">
            <CameraIcon className="h-5 w-5 mr-2" />
            Añadir Página / Capturar
          </Button>
          {/* Input de archivo oculto, se controla mediante la referencia. */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*" // Acepta cualquier tipo de imagen.
            multiple // Permite seleccionar múltiples archivos.
          />
        </div>

        {/* Muestra la sección de previsualización si hay imágenes cargadas. */}
        {imagePreviews.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-700">Páginas Capturadas:</h3>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {imagePreviews.map((src, index) => (
                <div key={index} className="relative group">
                  <img src={src} alt={`preview ${index}`} className="rounded-md object-cover aspect-square" />
                  <button
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Eliminar imagen"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
            <Button
              onClick={handleProcessClick}
              className="mt-6 w-full sm:w-auto"
              variant="success"
            >
              Procesar {imagePreviews.length} Página(s)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaptureScreen;
