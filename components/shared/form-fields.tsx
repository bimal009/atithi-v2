"use client"

import { useState } from "react"
import { format, parseISO } from "date-fns"
import { CalendarIcon, EyeIcon, EyeOffIcon } from "lucide-react"
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { SettingRow } from "@/components/shared/setting-row"
import { TODAY } from "@/lib/constants"
import { formatDate } from "@/lib/format"

type FieldProps<T extends FieldValues> = {
  control: Control<T>
  name: FieldPath<T>
  label: string
  description?: string
}

export function InputField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  prefix,
  suffix,
  icon,
  hideLabel,
  type = "text",
  ...props
}: FieldProps<T> & {
  prefix?: string
  suffix?: string
  icon?: React.ReactNode
  // The label is read out only, and shows as the placeholder.
  hideLabel?: boolean
} & Omit<React.ComponentProps<"input">, "name" | "prefix">) {
  const [visible, setVisible] = useState(false)

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name} className={hideLabel ? "sr-only" : undefined}>
            {label}
          </FieldLabel>
          <InputGroup className={hideLabel ? "h-11 rounded-xl bg-card" : "bg-card"}>
            {icon && <InputGroupAddon>{icon}</InputGroupAddon>}
            {prefix && (
              <InputGroupAddon>
                <InputGroupText>{prefix}</InputGroupText>
              </InputGroupAddon>
            )}
            <InputGroupInput
              placeholder={hideLabel ? label : undefined}
              {...props}
              {...field}
              id={name}
              type={visible ? "text" : type}
              value={Number.isNaN(field.value) ? "" : (field.value ?? "")}
              aria-invalid={fieldState.invalid}
              onChange={(event) =>
                field.onChange(
                  type === "number"
                    ? event.target.valueAsNumber
                    : event.target.value
                )
              }
            />
            {suffix && (
              <InputGroupAddon align="inline-end">
                <InputGroupText>{suffix}</InputGroupText>
              </InputGroupAddon>
            )}
            {type === "password" && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
                  aria-pressed={visible}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOffIcon /> : <EyeIcon />}
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
          {description && !fieldState.error && (
            <FieldDescription className="text-xs">{description}</FieldDescription>
          )}
          <FieldError className="text-xs" errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}

export function TextareaField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  rows = 3,
  icon,
  placeholder,
}: FieldProps<T> & {
  rows?: number
  icon?: React.ReactNode
  placeholder?: string
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <InputGroup className="bg-card">
            {icon && (
              <InputGroupAddon className="self-start pt-2.5">{icon}</InputGroupAddon>
            )}
            <InputGroupTextarea
              {...field}
              id={name}
              rows={rows}
              placeholder={placeholder}
              aria-invalid={fieldState.invalid}
            />
          </InputGroup>
          {description && !fieldState.error && (
            <FieldDescription className="text-xs">{description}</FieldDescription>
          )}
          <FieldError className="text-xs" errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}

export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  options,
  labels,
  icon,
  placeholder = "Choose one",
}: FieldProps<T> & {
  icon?: React.ReactNode
  placeholder?: string
  options: readonly string[]
  /** What to show for an option, when it is not the value itself. */
  labels?: Record<string, string>
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Select items={labels} value={field.value || null} onValueChange={field.onChange}>
            <SelectTrigger id={name} aria-invalid={fieldState.invalid} className="w-full">
              {icon && (
                <span className="text-muted-foreground [&>svg]:size-4">{icon}</span>
              )}
              <SelectValue placeholder={placeholder} className="flex-1 text-left" />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {options.map((option) => (
                <SelectItem key={option} value={option}>
                  {labels?.[option] ?? option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description && !fieldState.error && (
            <FieldDescription className="text-xs">{description}</FieldDescription>
          )}
          <FieldError className="text-xs" errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}

export function CheckboxField<T extends FieldValues>({
  control,
  name,
  label,
  description,
}: FieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field orientation="horizontal" data-invalid={fieldState.invalid}>
          <Checkbox
            id={name}
            checked={field.value}
            onCheckedChange={field.onChange}
            aria-invalid={fieldState.invalid}
          />
          <FieldContent>
            <FieldLabel htmlFor={name}>{label}</FieldLabel>
            {description && (
              <FieldDescription className="text-xs">{description}</FieldDescription>
            )}
            <FieldError className="text-xs" errors={[fieldState.error]} />
          </FieldContent>
        </Field>
      )}
    />
  )
}

export function SwitchField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  children,
}: FieldProps<T> & { children?: React.ReactNode }) {
  return (
    <SettingRow label={label} description={description}>
      {children}
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Switch
            aria-label={label}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        )}
      />
    </SettingRow>
  )
}

export function RadioField<T extends FieldValues>({
  control,
  name,
  label,
  options,
}: FieldProps<T> & {
  options: readonly { value: string; description?: string }[]
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldTitle>{label}</FieldTitle>
          <RadioGroup
            aria-label={label}
            value={field.value}
            onValueChange={field.onChange}
          >
            {options.map((option) => (
              <FieldLabel
                key={option.value}
                htmlFor={`${name}-${option.value}`}
              >
                <Field orientation="horizontal">
                  <RadioGroupItem
                    id={`${name}-${option.value}`}
                    value={option.value}
                  />
                  <FieldContent>
                    <FieldTitle>{option.value}</FieldTitle>
                    {option.description && (
                      <FieldDescription className="text-xs">
                        {option.description}
                      </FieldDescription>
                    )}
                  </FieldContent>
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
          <FieldError className="text-xs" errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}

export function DateField<T extends FieldValues>({
  control,
  name,
  label,
  description,
}: FieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  id={name}
                  variant="outline"
                  className="justify-start px-3 font-normal"
                  aria-invalid={fieldState.invalid}
                />
              }
            >
              <CalendarIcon className="text-muted-foreground" />
              {field.value ? formatDate(field.value, "d MMM yyyy") : "Choose a date"}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
              <Calendar
                mode="single"
                required
                selected={parseISO(field.value)}
                defaultMonth={parseISO(field.value)}
                today={parseISO(TODAY)}
                disabled={{ before: parseISO(TODAY) }}
                onSelect={(date) => field.onChange(format(date, "yyyy-MM-dd"))}
              />
            </PopoverContent>
          </Popover>
          {description && !fieldState.error && (
            <FieldDescription className="text-xs">{description}</FieldDescription>
          )}
          <FieldError className="text-xs" errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}
