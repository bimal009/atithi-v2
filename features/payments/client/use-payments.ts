import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getInvoice, getInvoices, getPayments, recordPayment } from "../api/payments"

export function usePayments() {
  return useQuery({ queryKey: ["payments"], queryFn: getPayments })
}

export function useRecordPayment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: recordPayment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["payments"] }),
  })
}

export function useInvoices() {
  return useQuery({ queryKey: ["invoices"], queryFn: getInvoices })
}

export function useInvoice(invoiceId: string) {
  return useQuery({
    queryKey: ["invoice", invoiceId],
    queryFn: () => getInvoice(invoiceId),
  })
}
