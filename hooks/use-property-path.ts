import { useParams } from "next/navigation"

export function usePropertyPath() {
  const { propertyId } = useParams<{ propertyId: string }>()
  return { propertyId, base: `/properties/${propertyId}` }
}
