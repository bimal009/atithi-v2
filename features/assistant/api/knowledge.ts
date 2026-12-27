import { api } from "@/lib/api/client";

import type { KnowledgeFormValues } from "../knowledge";

export async function getKnowledge(
  propertyId: string,
  query: NonNullable<Parameters<(typeof api.knowledge)[":propertyId"]["$get"]>[0]>["query"],
) {
  const res = await api.knowledge[":propertyId"].$get({ param: { propertyId }, query });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return { items: body.data, total: body.meta.total };
}

export async function createKnowledge(propertyId: string, values: KnowledgeFormValues) {
  const res = await api.knowledge[":propertyId"].$post({ param: { propertyId }, json: values });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function updateKnowledge(knowledgeId: string, values: KnowledgeFormValues) {
  const res = await api.knowledge[":knowledgeId"].$put({ param: { knowledgeId }, json: values });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function deleteKnowledge(knowledgeId: string) {
  const res = await api.knowledge[":knowledgeId"].$delete({ param: { knowledgeId } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}
