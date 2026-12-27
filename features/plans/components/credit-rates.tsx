import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CONTACT } from "@/lib/constants"
import { formatNpr, formatNumber, plural } from "@/lib/format"

import { CREDIT_PACKS, CREDIT_RATES, TOPUP_MONTHS } from "../api/plans"

const ROW = "h-12 border-0 odd:bg-muted/60 hover:bg-transparent odd:hover:bg-muted/60"
const NAME = "rounded-l-lg px-3 font-normal whitespace-normal text-foreground"
const VALUE = "rounded-r-lg px-3 text-right tabular-nums"

export function CreditRates() {
  return (
    <div className="mt-4 grid gap-4 @3xl:grid-cols-2">
      <section className="panel px-3 pt-5 pb-3">
        <h3 className="px-3 text-base font-semibold">What a credit buys</h3>
        <p className="mt-1 mb-3 px-3 text-sm text-muted-foreground">Plan credits reset every month.</p>
        <Table>
          <TableHeader className="sr-only">
            <TableRow>
              <TableHead>Use</TableHead>
              <TableHead>Credits</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Object.values(CREDIT_RATES).map((rate) => (
              <TableRow key={rate.use} className={ROW}>
                <TableHead scope="row" className={NAME}>{rate.use}</TableHead>
                <TableCell className={VALUE}>{plural(rate.credits, "credit")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
      <section className="panel px-3 pt-5 pb-3">
        <h3 className="px-3 text-base font-semibold">Need more?</h3>
        <p className="mt-1 mb-3 px-3 text-sm text-muted-foreground">
          Top-up credits last {TOPUP_MONTHS} months. Prices are plus VAT. Message us on{" "}
          <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="font-medium text-foreground underline">
            WhatsApp
          </a>{" "}
          to add them.
        </p>
        <Table>
          <TableHeader className="sr-only">
            <TableRow>
              <TableHead>Top-up</TableHead>
              <TableHead>Price</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CREDIT_PACKS.map((pack) => (
              <TableRow key={pack.credits} className={ROW}>
                <TableHead scope="row" className={NAME}>{formatNumber(pack.credits)} credits</TableHead>
                <TableCell className={VALUE}>{formatNpr(pack.price)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  )
}
