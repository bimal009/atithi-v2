"use client";

import {
  GlobeIcon,
} from "lucide-react";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page";
import { DemoButton } from "@/components/shared/demo-button";
import { InputField } from "@/components/shared/form-fields";
import { SectionCard } from "@/components/shared/section-card";
import { usePropertyPath } from "@/hooks/use-property-path";

import { useDomains } from "../client/use-website";
import { RecordsTable } from "../components/records-table";
import { domainSchema, type DomainValues } from "../schema";

export function ConnectDomainPage() {
  const { base } = usePropertyPath();
  const { data } = useDomains();
  const [domain, setDomain] = useState<string>();
  const form = useForm<DomainValues>({
    resolver: zodResolver(domainSchema),
    defaultValues: { domain: "" },
  });

  if (!data) return <PageSkeleton />;

  return (
    <Page>
      <div className="flex w-full max-w-5xl flex-col gap-6">
        <PageHeader
          back={{ href: `${base}/website/domain`, label: "Domain" }}
          title="Connect a domain"
          description="Usually ready within an hour. Your current address keeps working."
        />
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <SectionCard title="Which domain do you own?">
            <form
              onSubmit={form.handleSubmit((values) => setDomain(values.domain))}
              noValidate
              className="flex flex-col items-start gap-4"
            >
              <InputField
                control={form.control}
                name="domain"
                icon={<GlobeIcon />}
                label="Domain"
                placeholder="lakesideretreat.com"
              />
              <Button type="submit">Continue</Button>
            </form>
          </SectionCard>
          <SectionCard title="How it works">
            <ol className="flex list-decimal flex-col gap-3 pl-4 text-sm text-muted-foreground">
              <li>Enter the domain you already bought.</li>
              <li>Add the records we show you where you bought it.</li>
              <li>
                Check the records. Your website moves to the new address once
                they match.
              </li>
            </ol>
          </SectionCard>
        </div>
        {domain && (
          <SectionCard
            title={`Add these records for ${domain}`}
            description="Do this where you bought the domain, then check them here."
            action={<DemoButton size="sm">Check records</DemoButton>}
            flush
          >
            <RecordsTable records={data.records} status="Pending" />
          </SectionCard>
        )}
      </div>
    </Page>
  );
}
