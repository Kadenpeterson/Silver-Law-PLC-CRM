import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Scale, FileText, Clock, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatDate, contactDisplayName, MATTER_TYPES, MATTER_STATUSES, DOCUMENT_CATEGORIES,
} from "@/lib/utils";
import Link from "next/link";

export default async function PortalPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Find the contact linked to this portal user
  const contact = await prisma.contact.findFirst({
    where: { portalEnabled: true, email: session.user.email ?? "" },
    include: {
      matters: {
        where: { status: { notIn: ["CLOSED"] } },
        include: {
          assignedTo: { select: { name: true, title: true } },
          documents: {
            orderBy: { createdAt: "desc" },
            take: 10,
          },
          deadlines: {
            where: { isCompleted: false },
            orderBy: { dueDate: "asc" },
            take: 5,
          },
        },
        orderBy: { openDate: "desc" },
      },
    },
  });

  if (!contact) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Scale className="h-12 w-12 text-blue-900 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-900">Portal Not Configured</h1>
          <p className="text-gray-500 mt-2">Please contact Silver Law PLC to set up your portal access.</p>
        </div>
      </div>
    );
  }

  const clientName = contactDisplayName(contact);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Portal Header */}
      <header className="bg-blue-950 text-white px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Scale className="h-6 w-6 text-amber-400" />
            <div>
              <div className="font-bold">Silver Law PLC</div>
              <div className="text-xs text-blue-300">Client Portal</div>
            </div>
          </div>
          <div className="text-sm text-blue-200">Welcome, {clientName}</div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Cases</h1>
          <p className="text-gray-500 text-sm mt-1">
            View the status of your active matters with Silver Law PLC.
            For any questions, please call our office directly.
          </p>
        </div>

        {contact.matters.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              No active matters. Contact our office for assistance.
            </CardContent>
          </Card>
        ) : (
          contact.matters.map(matter => {
            const matterType = MATTER_TYPES.find(t => t.value === matter.type);
            const matterStatus = MATTER_STATUSES.find(s => s.value === matter.status);
            return (
              <Card key={matter.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{matter.title}</CardTitle>
                      <p className="text-sm text-gray-500 mt-1">
                        Matter #{matter.matterNumber} · Opened {formatDate(matter.openDate)}
                      </p>
                      {matter.assignedTo && (
                        <p className="text-sm text-gray-600 mt-0.5">
                          Your representative: {matter.assignedTo.name}
                          {matter.assignedTo.title && `, ${matter.assignedTo.title}`}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1 text-right">
                      <Badge variant="info">{matterType?.label ?? matter.type}</Badge>
                      <div>
                        <StatusBadge status={matter.status} />
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Upcoming deadlines visible to client */}
                  {matter.deadlines.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                        <Clock className="h-4 w-4" /> Important Dates
                      </h4>
                      <div className="space-y-1">
                        {matter.deadlines.map(d => (
                          <div key={d.id} className="flex items-center justify-between text-sm py-1">
                            <span className="text-gray-700">{d.title}</span>
                            <span className="text-gray-500">{formatDate(d.dueDate)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Documents visible to client */}
                  {matter.documents.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                        <FileText className="h-4 w-4" /> Your Documents
                      </h4>
                      <div className="space-y-1">
                        {matter.documents.slice(0, 5).map(doc => {
                          const cat = DOCUMENT_CATEGORIES.find(c => c.value === doc.category);
                          return (
                            <div key={doc.id} className="flex items-center gap-2 text-sm py-1">
                              <FileText className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                              <a
                                href={doc.filePath}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-900 hover:underline flex-1 truncate"
                              >
                                {doc.name}
                              </a>
                              <span className="text-xs text-gray-400">{cat?.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          <div className="flex items-center gap-2 font-medium mb-1">
            <MessageSquare className="h-4 w-4" /> Need to reach us?
          </div>
          <p>Please call or email our office directly. Do not send sensitive tax documents through this portal.</p>
        </div>
      </main>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "success" | "warning" | "info" | "secondary" }> = {
    INTAKE: { label: "Getting Started", variant: "info" },
    ANALYSIS: { label: "Under Review", variant: "warning" },
    ACTIVE: { label: "In Progress", variant: "success" },
    PENDING_IRS: { label: "Waiting on IRS", variant: "warning" },
    PENDING_CLIENT: { label: "Action Needed", variant: "warning" },
    IN_APPEALS: { label: "In Appeals", variant: "info" },
    TAX_COURT: { label: "Tax Court", variant: "info" },
    RESOLVED: { label: "Resolved", variant: "success" },
    CLOSED: { label: "Closed", variant: "secondary" },
  };
  const s = map[status] ?? { label: status, variant: "secondary" as const };
  return <Badge variant={s.variant}>{s.label}</Badge>;
}
