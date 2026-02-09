// Importaciones de los tipos necesarios.
import { StoredVoucher, VoucherData } from '../types';

// Clave única utilizada para guardar y recuperar los datos del localStorage.
const VOUCHER_STORAGE_KEY = 'scanvalue_pro_vouchers';

/**
 * Obtiene todos los vales guardados del localStorage.
 * @returns Un array de objetos StoredVoucher. Devuelve un array vacío si no hay datos o si ocurre un error.
 */
export function getVouchers(): StoredVoucher[] {
  try {
    const storedData = localStorage.getItem(VOUCHER_STORAGE_KEY);
    // Si hay datos, los parsea de JSON a un array de objetos. Si no, devuelve un array vacío.
    return storedData ? JSON.parse(storedData) : [];
  } catch (error) {
    console.error('Fallo al recuperar los vales del localStorage', error);
    return [];
  }
}

/**
 * Guarda o actualiza un vale en el localStorage.
 * @param voucher - El objeto StoredVoucher a guardar.
 */
export function saveVoucher(voucher: StoredVoucher): void {
  try {
    const vouchers = getVouchers(); // Obtiene la lista actual de vales.
    // Busca si ya existe un vale con el mismo ID.
    const existingIndex = vouchers.findIndex(v => v.id === voucher.id);
    if (existingIndex > -1) {
      // Si existe, lo actualiza.
      vouchers[existingIndex] = voucher;
    } else {
      // Si no existe, lo añade al principio del array para que aparezca primero en el historial.
      vouchers.unshift(voucher);
    }
    // Guarda el array actualizado en localStorage, convirtiéndolo a una cadena JSON.
    localStorage.setItem(VOUCHER_STORAGE_KEY, JSON.stringify(vouchers));
    // FIX: Added curly braces to the catch block to correct the syntax.
  } catch (error) {
    console.error('Fallo al guardar el vale en el localStorage', error);
  }
}

/**
 * Comprueba si un vale es un duplicado basándose en una combinación de campos clave.
 * @param voucherData - Los datos del vale a comprobar.
 * @returns `true` si se considera un duplicado, `false` en caso contrario.
 */
export function checkForDuplicate(voucherData: VoucherData): boolean {
  const vouchers = getVouchers();
  // Crea una clave única combinando los valores de los campos más representativos.
  const keyToCheck = [
    voucherData.folio.value,
    voucherData.fecha.value,
    voucherData.partida.value,
    voucherData.lote.value,
    voucherData.caducidad.value,
  ].join('|').toLowerCase();

  // Si la clave está vacía, no se considera duplicado.
  if(keyToCheck.replace(/\|/g, '').trim() === '') return false;

  // Comprueba si algún vale guardado tiene la misma clave.
  return vouchers.some(stored => {
    const storedKey = [
      stored.data.folio.value,
      stored.data.fecha.value,
      stored.data.partida.value,
      stored.data.lote.value,
      stored.data.caducidad.value,
    ].join('|').toLowerCase();
    return storedKey === keyToCheck;
  });
}

/**
 * Elimina un vale del localStorage por su ID.
 * @param voucherId - El ID del vale a eliminar.
 */
export function deleteVoucher(voucherId: string): void {
    try {
        let vouchers = getVouchers();
        // Filtra el array para excluir el vale con el ID proporcionado.
        vouchers = vouchers.filter(v => v.id !== voucherId);
        // Guarda el array actualizado en localStorage.
        localStorage.setItem(VOUCHER_STORAGE_KEY, JSON.stringify(vouchers));
    } catch (error) {
        console.error('Fallo al eliminar el vale del localStorage', error);
    }
}