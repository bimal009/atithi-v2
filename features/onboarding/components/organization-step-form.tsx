"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowRightIcon,
  Building2Icon,
  MailIcon,
  PhoneIcon,
  ReceiptTextIcon,
  type LucideIcon,
} from "lucide-react";
import { Controller, useForm, useWatch, type Control } from "react-hook-form";

import { Logo, LogoMark } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "@/components/ui/toast";
import { useLogout } from "@/features/auth/client/use-auth";
import { useCreateOrganization } from "@/features/organization/client/use-organization";
import { authClient } from "@/lib/auth";
import { cn } from "@/lib/utils";

import {
  createOrganizationSchema,
  organizationSizeSchema,
  type CreateOrganization,
} from "@/features/organization/schema";

const sizes = organizationSizeSchema.options;

function BoxField({
  control,
  name,
  label,
  prefix,
  type = "text",
  digits,
  icon: Icon,
  placeholder,
}: {
  control: Control<CreateOrganization>;
  name: "name" | "panNumber" | "phone" | "email";
  label: string;
  prefix?: string;
  type?: string;
  digits?: number;
  icon: LucideIcon;
  placeholder: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div>
          <label
            className={cn(
              "flex cursor-text items-center gap-3 rounded-2xl border border-input bg-white/80 px-4 py-2.5 transition-shadow focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/25",
              fieldState.invalid && "border-destructive",
            )}
          >
            <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium text-muted-foreground">{label}</span>
              <span className="flex gap-1.5 text-base">
                {prefix && (
                  <span className="text-muted-foreground">{prefix}</span>
                )}
                <input
                  {...field}
                  type={type}
                  placeholder={placeholder}
                  inputMode={digits ? "numeric" : undefined}
                  onChange={(event) =>
                    field.onChange(
                      digits
                        ? event.target.value.replace(/\D/g, "").slice(0, digits)
                        : event.target.value,
                    )
                  }
                  aria-invalid={fieldState.invalid}
                  className="w-full min-w-0 bg-transparent outline-none placeholder:text-muted-foreground/60"
                />
              </span>
            </span>
          </label>
          <FieldError className="mt-1 text-xs" errors={[fieldState.error]} />
        </div>
      )}
    />
  );
}

export function OrganizationStepForm() {
  const create = useCreateOrganization();
  const logout = useLogout();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const form = useForm<CreateOrganization>({
    resolver: zodResolver(createOrganizationSchema),
    defaultValues: {
      name: "",
      panNumber: "",
      phone: "",
      email: "",
      propertyCount: "Just one",
    },
  });
  const preview = useWatch({ control: form.control });

  return (
    <div className="flex min-h-svh flex-col gap-6 bg-background p-4 md:p-8">
      <header className="self-start rounded-full glass bg-white/75 px-5 py-3">
        <Logo />
      </header>

      <main className="m-auto grid w-full max-w-md overflow-hidden rounded-3xl glass bg-white/85 lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <form
          noValidate
          onSubmit={form.handleSubmit((values) => {
            toast
              .promise(create.mutateAsync(values), {
                loading: { title: "Saving your business", type: "loading" },
                success: { title: "Business saved", type: "success" },
                error: (error: Error) => ({
                  title: error.message,
                  type: "error",
                }),
              })
              .catch(() => {});
          })}
          className="flex flex-col gap-3 p-6 md:p-10"
        >
          <div className="mb-3">
            <h1 className="text-3xl font-bold tracking-tight">
              Tell us about your business
            </h1>
            <p className="mt-2 text-base text-muted-foreground">
              These details go on your invoices and are shared by all your
              properties.
            </p>
          </div>

          <BoxField
            control={form.control}
            name="name"
            icon={Building2Icon}
            placeholder="Himalayan Retreat Pvt. Ltd."
            label="Registered business name"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <BoxField
              control={form.control}
              name="panNumber"
              icon={ReceiptTextIcon}
              placeholder="9 digits"
              label="PAN or VAT number"
              digits={9}
            />
            <BoxField
              control={form.control}
              name="phone"
              icon={PhoneIcon}
              placeholder="98XXXXXXXX"
              label="Business phone"
              prefix="+977"
              type="tel"
              digits={10}
            />
          </div>
          <BoxField
            control={form.control}
            name="email"
              icon={MailIcon}
              placeholder="accounts@yourhotel.com"
            label="Billing email"
            type="email"
          />

          <Controller
            control={form.control}
            name="propertyCount"
            render={({ field }) => (
              <div className="mt-2">
                <p className="mb-2 text-sm font-medium">
                  How many properties do you run?
                </p>
                <RadioGroup
                  aria-label="How many properties do you run?"
                  value={field.value}
                  onValueChange={field.onChange}
                  className="grid-cols-3"
                >
                  {sizes.map((size) => (
                    <label
                      key={size}
                      className="flex h-11 cursor-pointer items-center justify-center rounded-full border border-input bg-white/70 text-sm font-medium has-data-checked:border-primary has-data-checked:bg-accent has-data-checked:text-accent-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                    >
                      <span className="sr-only">
                        <RadioGroupItem value={size} />
                      </span>
                      {size}
                    </label>
                  ))}
                </RadioGroup>
              </div>
            )}
          />

          <Button
            type="submit"
            disabled={create.isPending}
            className="mt-5 h-12 w-full rounded-full"
          >
            {create.isPending ? "Saving" : "Continue"}
            <ArrowRightIcon />
          </Button>
        </form>

        {/* Live preview of the workspace, decorative only */}
        <div
          aria-hidden
          className="relative overflow-hidden bg-primary/10 max-lg:hidden"
        >
          <div className="absolute top-14 right-0 bottom-0 left-14 flex overflow-hidden rounded-tl-3xl bg-card">
            <div className="flex w-16 flex-col items-center gap-5 pt-6">
              <LogoMark />
              {[0, 1, 2, 3].map((item) => (
                <span key={item} className="size-4 rounded-sm bg-muted" />
              ))}
            </div>
            <div className="flex-1 rounded-tl-2xl bg-primary/5 p-6">
              <div className="h-3 w-24 rounded-full bg-primary/15" />
              <div className="mt-6 panel p-7">
                <span className="flex size-14 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-foreground">
                  {preview.name?.trim().charAt(0).toUpperCase() || "H"}
                </span>
                <p className="mt-8 text-2xl font-semibold tracking-tight wrap-anywhere">
                  {preview.name || "Your business"}
                </p>
                <p className="mt-2 text-sm text-muted-foreground wrap-anywhere">
                  {preview.email || "billing email"}
                </p>
              </div>
              <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-primary/15 p-6">
                <div className="h-3 w-28 rounded-full bg-primary/15" />
                <div className="h-16 rounded-xl bg-card/70" />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="flex items-center justify-between gap-4 rounded-full glass bg-white/75 py-2 pr-2 pl-6 text-sm">
        <div className="min-w-0">
          <p className="text-muted-foreground">Logged in as:</p>
          <p className="truncate font-medium">{session?.user.email}</p>
        </div>
        <Button
          variant="outline"
          className="rounded-full px-5"
          disabled={logout.isPending}
          onClick={() =>
            logout.mutate(undefined, {
              onSuccess: () => {
                queryClient.clear();
                router.push("/login");
              },
            })
          }
        >
          Log out
        </Button>
      </footer>
    </div>
  );
}
