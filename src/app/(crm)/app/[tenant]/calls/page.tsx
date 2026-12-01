import { notFound } from "next/navigation"

import { CallsEntry } from "@/components/crm/calls/calls-entry"
import { EmptyWorkspace } from "@/components/crm/live/empty-workspace"
import { getLiveCrmWithThreads } from "@/lib/crm/live"

export const metadata = { title: "שיחות" }

export default async function CallsPage({ params }: { params: Promise<{ tenant: string }> }) {
  const { tenant } = await params
  const data = await getLiveCrmWithThreads(tenant)
  if (!data) notFound()

  if (data.contacts.length === 0) {
    return (
      <EmptyWorkspace
        title="שיחות"
        heading="עוד אין שיחות"
        text="כל שיחה שהסוכן הקולי עונה עליה תופיע כאן, עם סיכום, תמלול והקלטה, ואפשרות להתקשר חזרה."
        addLabel={`הוספת ${data.pack.vocab.person}`}
        agentsHref={`${data.basePath}/agents`}
      />
    )
  }
  return <CallsEntry data={data} />
}
