import "server-only";

import {
  templateLanguageCodes,
  templateVariables,
} from "@/features/inbox/schema";
import { TEMPLATE_STATUS } from "@/lib/core/types";
import type { integration, messageTemplate } from "@/lib/db/schema";
import { decrypt } from "@/lib/encrypt";

type Integration = typeof integration.$inferSelect;
type Template = typeof messageTemplate.$inferSelect;

const call = async (
  row: Integration,
  method: "POST" | "DELETE",
  path: string,
  body?: object,
) => {
  const res = await fetch(
    `https://graph.facebook.com/${process.env.GRAPH_VERSION}/${path}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${decrypt(row.accessToken)}`,
        "Content-Type": "application/json",
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    },
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data.error?.error_user_msg ??
        data.error?.message ??
        "WhatsApp could not be reached.",
    );
  }
  return data;
};

export const submitTemplate = async (row: Integration, template: Template) => {
  const names = Object.entries(templateVariables).filter(([name]) =>
    template.text.includes(`{${name}}`),
  );
  const components = [
    {
      type: "body",
      text: template.text.replace(/\{(\w+)\}/g, "{{$1}}"),
      ...(names.length && {
        example: {
          body_text_named_params: names.map(([param_name, example]) => ({
            param_name,
            example,
          })),
        },
      }),
    },
  ];

  if (template.whatsappId) {
    await call(row, "POST", template.whatsappId, { components });
    return { whatsappStatus: "PENDING" as const, whatsappReason: null };
  }

  const whatsappName = `atithi_${template.id.replace(/\W/g, "_").toLowerCase()}`;
  const created = await call(
    row,
    "POST",
    `${row.parentAccountId}/message_templates`,
    {
      name: whatsappName,
      language: templateLanguageCodes[template.language],
      category: template.category,
      parameter_format: "named",
      components,
    },
  );
  return {
    whatsappId: String(created.id),
    whatsappName,
    whatsappStatus: TEMPLATE_STATUS.catch("PENDING").parse(created.status),
    whatsappReason: null,
  };
};

export const removeTemplate = (row: Integration, template: Template) =>
  call(
    row,
    "DELETE",
    `${row.parentAccountId}/message_templates?${new URLSearchParams({
      hsm_id: template.whatsappId!,
      name: template.whatsappName!,
    })}`,
  );
