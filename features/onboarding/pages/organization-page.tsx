"use client";

import { redirect } from "next/navigation";

import { useOrganization } from "@/features/organization/client/use-organization";

import { OrganizationFormSkeleton } from "../components/organization-form-skeleton";
import { OrganizationStepForm } from "../components/organization-step-form";

export function OrganizationPage() {
  const { data: organization, isPending } = useOrganization();

  if (isPending) return <OrganizationFormSkeleton />;
  if (organization) redirect("/overview");

  return <OrganizationStepForm />;
}
