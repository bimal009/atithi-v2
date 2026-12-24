import { delay } from "@/lib/delay"

import type { Invoice, Payment, PaymentFormValues } from "../schema"

const payments: Payment[] = [
  { id: "PAY-9041", guest: "Prakash Adhikari", reservationId: "HA-24822", method: "eSewa", receivedAt: "2026-12-23T16:12", amount: 24611, status: "Paid" },
  { id: "PAY-9040", guest: "Emma Lindqvist", reservationId: "HA-24824", method: "Card", receivedAt: "2026-12-23T14:00", amount: 30578, status: "Queued" },
  { id: "PAY-9038", guest: "Suresh Thapa", reservationId: "HA-24811", method: "Cash", receivedAt: "2026-12-23T10:44", amount: 11933, status: "Paid" },
  { id: "PAY-9037", guest: "Tenzin Sherpa", reservationId: "HA-24799", method: "Fonepay", receivedAt: "2026-12-23T09:20", amount: 29330, status: "Paid" },
  { id: "PAY-9033", guest: "Anita Gurung", reservationId: "HA-24817", method: "Khalti", receivedAt: "2026-12-22T14:38", amount: 18272, status: "Paid" },
  { id: "PAY-9030", guest: "Claire Fontaine", reservationId: "HA-24838", method: "Card", receivedAt: "2026-12-21T19:06", amount: 20510, status: "Paid" },
  { id: "PAY-9026", guest: "Dipendra Chaudhary", reservationId: "HA-24840", method: "eSewa", receivedAt: "2026-12-20T11:52", amount: 4773, status: "Refunded" },
]

const invoices: Invoice[] = [
  { id: "INV-2083-0418", billedTo: "Suresh Thapa", address: "Nadipur, Pokhara", reservationId: "HA-24811", roomType: "Standard Garden", nights: 3, rate: 6400, issuedOn: "2026-12-23", paid: 23866, status: "Paid" },
  { id: "INV-2083-0417", billedTo: "Tenzin Sherpa", address: "Namche, Solukhumbu", reservationId: "HA-24799", roomType: "Deluxe Lake View", nights: 6, rate: 9800, issuedOn: "2026-12-23", paid: 29330, status: "Partial" },
  { id: "INV-2083-0416", billedTo: "Everest Trails Pvt. Ltd.", address: "Thamel, Kathmandu", reservationId: "HA-24750", roomType: "Standard Garden", nights: 18, rate: 6400, issuedOn: "2026-12-22", paid: 0, status: "Unpaid" },
  { id: "INV-2083-0415", billedTo: "Sabina Maharjan", address: "Kirtipur, Kathmandu", reservationId: "HA-24762", roomType: "Deluxe Lake View", nights: 4, rate: 9800, issuedOn: "2026-12-22", paid: 48726, status: "Paid" },
  { id: "INV-2083-0412", billedTo: "Annapurna Study Tours", address: "Lakeside, Pokhara", reservationId: "HA-24755", roomType: "Twin Mountain View", nights: 21, rate: 8200, issuedOn: "2026-12-14", paid: 0, status: "Overdue" },
  { id: "INV-2083-0406", billedTo: "Binod Karki", address: "Biratnagar, Morang", reservationId: "HA-24759", roomType: "Standard Garden", nights: 2, rate: 6400, issuedOn: "2026-12-11", paid: 0, status: "Refunded" },
]

export const invoiceTotals = (invoice: Invoice) => {
  const subtotal = invoice.nights * invoice.rate
  const service = subtotal * 0.1
  const vat = (subtotal + service) * 0.13
  return { subtotal, service, vat, total: Math.round(subtotal + service + vat) }
}

export const getPayments = () =>
  delay({
    payments: [...payments],
    toCollect: 286410,
    dueToday: 61200,
    byMethod: [
      { label: "Cash", value: 1184300, text: "11,84,300" },
      { label: "Fonepay QR", value: 1062800, text: "10,62,800" },
      { label: "Khalti", value: 824500, text: "8,24,500" },
      { label: "eSewa", value: 716900, text: "7,16,900" },
      { label: "Card", value: 489200, text: "4,89,200" },
    ],
  })

export function recordPayment(values: PaymentFormValues) {
  const payment: Payment = {
    ...values,
    id: `PAY-${9042 + payments.length}`,
    receivedAt: "2026-12-23T18:25",
    status: "Paid",
  }
  payments.unshift(payment)
  return delay(payment)
}

export const getInvoices = () => delay([...invoices])

export const getInvoice = (invoiceId: string) =>
  delay(invoices.find((invoice) => invoice.id === invoiceId) ?? null)
