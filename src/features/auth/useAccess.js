import { useMutation } from "@tanstack/react-query";
import { login, registerAccount } from "./api";

/** Envia uma vez, sem novas tentativas automáticas nem fila offline. */
export function useAccess(signup) {
  return useMutation({
    mutationFn: signup ? registerAccount : login,
    retry: false,
    networkMode: "always",
    gcTime: 0,
  });
}
