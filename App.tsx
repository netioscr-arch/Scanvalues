// Importaciones necesarias de React y de los tipos y componentes de la aplicación.
// FIX: Combined React imports and removed syntax error.
import React, { useState, useCallback } from 'react';
import { AppState, VoucherData, StoredVoucher } from './types';
import Header from './components/Header';
import CaptureScreen from './screens/CaptureScreen';
import EditScreen from './screens/EditScreen';
import HistoryScreen from './screens/HistoryScreen';
import ManualEntryScreen from './screens/ManualEntryScreen';
import { extractVoucherData } from './services/geminiService';
import LoadingSpinner from './components/LoadingSpinner';

/**
 * Componente principal de la aplicación (App).
 * Gestiona el estado global, como la pantalla actual, las imágenes capturadas,
 * los datos extraídos y los estados de carga/error.
 */
const App: React.FC = () => {
  // Estado para controlar qué pantalla se muestra al usuario (CAPTURE, EDIT, etc.).
  const [appState, setAppState] = useState<AppState>(AppState.CAPTURE);
  // Estado para almacenar las imágenes capturadas por el usuario en formato base64.
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  // Estado para almacenar los datos del vale extraídos por la IA.
  const [extractedData, setExtractedData] = useState<VoucherData | null>(null);
  // Estado para mostrar un indicador de carga mientras la IA procesa las imágenes.
  const [isLoading, setIsLoading] = useState<boolean>(false);
  // Estado para almacenar mensajes de error y mostrarlos al usuario.
  const [error, setError] = useState<string | null>(null);

  /**
   * Manejador que se activa cuando el usuario captura imágenes.
   * Almacena las imágenes y llama a la función para procesarlas.
   */
  const handleImagesCaptured = (images: string[]) => {
    setCapturedImages(images);
    handleProcessImages(images);
  };

  /**
   * Función asíncrona para procesar las imágenes utilizando el servicio de Gemini.
   * Utiliza useCallback para memorizar la función y evitar recreaciones innecesarias.
   */
  const handleProcessImages = useCallback(async (images: string[]) => {
    if (images.length === 0) return; // No hace nada si no hay imágenes.
    setIsLoading(true); // Activa el estado de carga.
    setError(null); // Limpia errores anteriores.
    try {
      // Llama al servicio de Gemini para extraer los datos del vale.
      const data = await extractVoucherData(images);
      setExtractedData(data); // Guarda los datos extraídos.
      setAppState(AppState.EDIT); // Cambia a la pantalla de edición.
    } catch (err) {
      console.error(err);
      // En caso de error, muestra un mensaje al usuario y vuelve a la pantalla de captura.
      setError('Error al procesar las imágenes. Por favor, inténtalo de nuevo o introduce los datos manualmente.');
      setAppState(AppState.CAPTURE);
    } finally {
      setIsLoading(false); // Desactiva el estado de carga.
    }
  }, []);

  /**
   * Manejador para cuando el usuario guarda los datos del vale.
   * Resetea el estado para permitir una nueva captura.
   */
  const handleSave = () => {
    setAppState(AppState.CAPTURE);
    setCapturedImages([]);
    setExtractedData(null);
  };

  /**
   * Manejador para cuando el usuario cancela la edición.
   * Resetea el estado.
   */
  const handleCancel = () => {
    setAppState(AppState.CAPTURE);
    setCapturedImages([]);
    setExtractedData(null);
  };

  /**
   * Manejador para ver un vale desde el historial.
   * Carga los datos del vale seleccionado y cambia a la pantalla de edición.
   */
  const handleViewVoucher = (voucher: StoredVoucher) => {
    setExtractedData(voucher.data);
    setCapturedImages(voucher.images);
    setAppState(AppState.EDIT);
  };

  /**
   * Función que renderiza el contenido principal de la aplicación
   * según el estado actual (isLoading, appState).
   */
  const renderContent = () => {
    // Si la aplicación está cargando, muestra un spinner.
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full pt-20">
          <LoadingSpinner />
          <p className="mt-4 text-lg text-gray-600">Analizando Vale...</p>
        </div>
      );
    }

    // Renderiza una pantalla diferente según el valor de appState.
    switch (appState) {
      case AppState.CAPTURE:
        return (
          <CaptureScreen
            onImagesCaptured={handleImagesCaptured}
            error={error}
            clearError={() => setError(null)}
          />
        );
      case AppState.EDIT:
        // Solo renderiza EditScreen si hay datos extraídos.
        if (extractedData) {
          return (
            <EditScreen
              initialData={extractedData}
              images={capturedImages}
              onSave={handleSave}
              onCancel={handleCancel}
            />
          );
        }
        return null;
      case AppState.HISTORY:
        return <HistoryScreen onViewVoucher={handleViewVoucher} />;
      case AppState.MANUAL_ENTRY:
        return <ManualEntryScreen onSave={handleSave} />;
      default:
        // Por defecto, muestra la pantalla de captura.
        return <CaptureScreen onImagesCaptured={handleImagesCaptured} error={error} clearError={() => setError(null)} />;
    }
  };

  // Renderizado del componente App.
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Header currentAppSate={appState} setAppState={setAppState} />
      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;