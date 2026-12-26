import { useRecords } from "../useRecords";
import { changeCustomer, getCustomers } from "./api";
/** Consulta e grava clientes na sessão atual. */
export function useCustomers(id, filters) {
  return useRecords(id, filters, getCustomers, changeCustomer);
}
