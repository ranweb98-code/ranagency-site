import { notFound } from "next/navigation"

import { CallsEntry } from "@/components/crm/calls/calls-entry"
import { getCrm } from "@/lib/crm/repository"

export const revalidate = 3600

export const metadata = { title: "שיחות" }

export default async function CallsPage({ params }: { params: Promise<{ tenant: string }> }) {
  const { tenant } = await params
  const data = await getCrm(tenant)
  if (!data) notFound()
  return <CallsEntry data={data} />
}
