import { z } from "zod";

export type ValidationError = {
  status: 400;
  error: "validation";
  message: string;
  fields: Record<string, string>;
};

export function parseZodError(error: z.ZodError): ValidationError {
  const { fieldErrors, formErrors } = z.flattenError(error);

  const fields = Object.fromEntries(
    Object.entries(fieldErrors).map(([key, messages]) => [
      key,
      (messages as string[])[0],
    ]),
  );

  return {
    status: 400,
    error: "validation",
    message: formErrors[0] ?? Object.values(fields)[0] ?? "Invalid input.",
    fields,
  };
}
