import { Suspense } from "react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Card, PageHeader, Skeleton } from "@/components/admin/page-header";
import { toggleMessageRead } from "@/app/admin/actions";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <>
      <PageHeader title="Messages" description="From the contact form." />
      <Suspense fallback={<Skeleton />}>
        <Messages />
      </Suspense>
    </>
  );
}

async function Messages() {
  await requireAdmin();
  const messages = await db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  if (messages.length === 0) return <Card>No messages yet.</Card>;
  return (
    <ul className="space-y-4">
      {messages.map((m) => (
        <li key={m.id}>
          <Card className={m.isRead ? "" : "border-brand"}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">
                  {!m.isRead && <span className="mr-2 inline-block size-2 rounded-full bg-accent align-middle" aria-label="Unread" />}
                  {m.name}
                </p>
                <p className="text-sm text-ink-soft">
                  <a href={`mailto:${m.email}`} className="text-brand-strong hover:underline">
                    {m.email}
                  </a>
                  {m.phone && <> · {m.phone}</>} · {formatDate(m.createdAt)}
                </p>
              </div>
              <form action={toggleMessageRead}>
                <input type="hidden" name="id" value={m.id} />
                <button type="submit" className="h-9 rounded-full border border-line-strong px-3.5 text-sm hover:border-ink">
                  Mark as {m.isRead ? "unread" : "read"}
                </button>
              </form>
            </div>
            <p className="mt-4 whitespace-pre-line text-ink">{m.message}</p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
