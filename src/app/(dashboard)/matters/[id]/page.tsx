import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/Header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import {
  contactDisplayName, formatDate, formatDateTime, formatCurrency,
  MATTER_TYPES, MATTER_STATUSES, DOCUMENT_CATEGORIES, DEADLINE_TYPES,
  deadlineUrgency, daysUntil,
} from "@/lib/utils";
import {
  User, Phone, Building2, Clock, FileText, CheckSquare,
  MessageSquare, StickyNote, AlertTriangle, ChevronRight,
} from "lucide-react";
import { MatterActions } from "./MatterActions";

export default async function MatterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const matter = await prisma.matter.findUnique({
    where: { id },
    include: {
      contact: { include: { referralSource: true } },
      assignedTo: true,
      createdBy: true,
      documents: { orderBy: { createdAt: "desc" } },
      deadlines: { where: { isCompleted: false }, orderBy: { dueDate: "asc" } },
      tasks: {
        where: { status: { notIn: ["COMPLETED", "CANCELLED"] } },
        include: { assignedTo: { select: { id: true, name: true } } },
        orderBy: { dueDate: "asc" },
      },
      notes: {
        include: { author: { select: { id: true, name: true } } },
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      },
      communications: {
        include: { createdBy: { select: { id: true, name: true } } },
        orderBy: { date: "desc" },
        take: 20,
      },
    },
  });

  if (!matter) notFound();

  const matterType = MATTER_TYPES.find(t => t.value === matter.type);
  const matterStatus = MATTER_STATUSES.find(s => s.value === matter.status);
  const clientName = contactDisplayName(matter.contact);

  // Group docs by category
  const docsByCategory = matter.documents.reduce((acc, doc) => {
    if (!acc[doc.category]) acc[doc.category] = [];
    acc[doc.category].push(doc);
    return acc;
  }, {} as Record<string, typeof matter.documents>);

  return (
    <div>
      <Header
        title={matter.title}
        subtitle={`${matter.matterNumber} · ${clientName}`}
        actions={<MatterActions matterId={matter.id} currentStatus={matter.status} />}
      />

      <div className="p-6 space-y-6">
        {/* Matter summary bar */}
        <div className="flex flex-wrap gap-2 items-center">
          <Badge variant="info">{matterType?.label ?? matter.type}</Badge>
          <StatusBadge status={matter.status} />
          <PriorityBadge priority={matter.priority} />
          {matter.taxYears && (
            <Badge variant="secondary">Tax Years: {matter.taxYears}</Badge>
          )}
          {matter.irsIdNumber && (
            <Badge variant="outline">IRS #: {matter.irsIdNumber}</Badge>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: key info */}
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Matter Details</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <InfoRow label="Opened" value={formatDate(matter.openDate)} />
                {matter.closeDate && <InfoRow label="Closed" value={formatDate(matter.closeDate)} />}
                <InfoRow label="Assigned To" value={matter.assignedTo?.name} />
                {matter.retainerAmount && (
                  <InfoRow label="Retainer" value={formatCurrency(matter.retainerAmount)} />
                )}
                {matter.irsOffice && <InfoRow label="IRS Office" value={matter.irsOffice} />}
                {matter.irsUnit && <InfoRow label="IRS Unit" value={matter.irsUnit} />}
                {matter.irsOfficerName && <InfoRow label="IRS Officer" value={matter.irsOfficerName} />}
                {matter.irsOfficerPhone && <InfoRow label="IRS Officer Phone" value={matter.irsOfficerPhone} />}
                {matter.description && (
                  <div>
                    <span className="text-xs text-gray-500">Description</span>
                    <p className="text-sm text-gray-800 mt-0.5 whitespace-pre-wrap">{matter.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-4 w-4" />Client</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Link href={`/contacts/${matter.contact.id}`} className="flex items-center gap-1.5 font-medium text-blue-900 hover:underline">
                  {matter.contact.type === "BUSINESS" ? <Building2 className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                  {clientName}
                </Link>
                {matter.contact.email && <div className="text-gray-600">{matter.contact.email}</div>}
                {matter.contact.phone && (
                  <div className="flex items-center gap-1 text-gray-600">
                    <Phone className="h-3 w-3" /> {matter.contact.phone}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upcoming Deadlines summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Active Deadlines ({matter.deadlines.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {matter.deadlines.length === 0 ? (
                  <p className="text-sm text-gray-500 px-4 pb-3">No open deadlines.</p>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {matter.deadlines.slice(0, 5).map(d => {
                      const urgency = deadlineUrgency(d.dueDate);
                      const days = daysUntil(d.dueDate);
                      return (
                        <div key={d.id} className="flex items-center gap-2 px-4 py-2">
                          {urgency === "overdue" && <AlertTriangle className="h-3.5 w-3.5 text-red-600 flex-shrink-0" />}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-900 truncate">{d.title}</p>
                            <p className={`text-xs ${urgency === "overdue" ? "text-red-600" : urgency === "critical" ? "text-orange-600" : "text-gray-500"}`}>
                              {formatDate(d.dueDate)}{days !== null && ` (${days < 0 ? `${Math.abs(days)}d overdue` : `${days}d left`})`}
                            </p>
                          </div>
                          {d.isCritical && <Badge variant="critical" className="text-xs">!</Badge>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right column: tabs */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="documents">
              <TabsList className="mb-4">
                <TabsTrigger value="documents">
                  <FileText className="h-3.5 w-3.5 mr-1.5" />
                  Documents ({matter.documents.length})
                </TabsTrigger>
                <TabsTrigger value="communications">
                  <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
                  Communications ({matter.communications.length})
                </TabsTrigger>
                <TabsTrigger value="tasks">
                  <CheckSquare className="h-3.5 w-3.5 mr-1.5" />
                  Tasks ({matter.tasks.length})
                </TabsTrigger>
                <TabsTrigger value="notes">
                  <StickyNote className="h-3.5 w-3.5 mr-1.5" />
                  Notes ({matter.notes.length})
                </TabsTrigger>
              </TabsList>

              {/* Documents Tab */}
              <TabsContent value="documents">
                <Card>
                  <CardContent className="p-4 space-y-4">
                    <Link href={`/documents?matterId=${matter.id}`}>
                      <div className="flex items-center justify-between text-sm text-blue-900 hover:underline mb-3">
                        <span>Manage documents</span>
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </Link>
                    {Object.keys(docsByCategory).length === 0 ? (
                      <p className="text-sm text-gray-500">No documents uploaded yet.</p>
                    ) : (
                      DOCUMENT_CATEGORIES
                        .filter(cat => docsByCategory[cat.value])
                        .map(cat => (
                          <div key={cat.value}>
                            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{cat.label}</h4>
                            <div className="space-y-1">
                              {docsByCategory[cat.value].map(doc => (
                                <div key={doc.id} className="flex items-center gap-2 text-sm py-1 px-2 rounded hover:bg-gray-50">
                                  <FileText className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                                  <a
                                    href={doc.filePath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 text-gray-800 hover:text-blue-900 truncate"
                                  >
                                    {doc.name}
                                  </a>
                                  {doc.taxYear && <Badge variant="secondary" className="text-xs">{doc.taxYear}</Badge>}
                                  <span className="text-xs text-gray-400">{formatDate(doc.createdAt)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Communications Tab */}
              <TabsContent value="communications">
                <Card>
                  <CardContent className="p-4">
                    {matter.communications.length === 0 ? (
                      <p className="text-sm text-gray-500">No communications logged yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {matter.communications.map(comm => (
                          <div key={comm.id} className="border border-gray-100 rounded-lg p-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <DirectionBadge direction={comm.direction} />
                                <Badge variant="secondary" className="text-xs">{comm.party}</Badge>
                                <Badge variant="outline" className="text-xs">{comm.type}</Badge>
                              </div>
                              <span className="text-xs text-gray-400 flex-shrink-0">{formatDate(comm.date)}</span>
                            </div>
                            <p className="text-sm font-medium text-gray-900 mt-1.5">{comm.subject}</p>
                            <p className="text-sm text-gray-600 mt-0.5">{comm.summary}</p>
                            {comm.irsForm && (
                              <p className="text-xs text-gray-500 mt-1">Form/Letter: {comm.irsForm}</p>
                            )}
                            <p className="text-xs text-gray-400 mt-1.5">Logged by {comm.createdBy?.name ?? "Unknown"} · {formatDateTime(comm.createdAt)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tasks Tab */}
              <TabsContent value="tasks">
                <Card>
                  <CardContent className="p-4">
                    {matter.tasks.length === 0 ? (
                      <p className="text-sm text-gray-500">No open tasks.</p>
                    ) : (
                      <div className="space-y-2">
                        {matter.tasks.map(task => (
                          <div key={task.id} className="flex items-start gap-3 py-2 border-b border-gray-100 last:border-0">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">{task.title}</p>
                              {task.description && <p className="text-xs text-gray-500 mt-0.5">{task.description}</p>}
                              <div className="flex items-center gap-2 mt-1">
                                {task.dueDate && (
                                  <span className={`text-xs ${daysUntil(task.dueDate) !== null && (daysUntil(task.dueDate) ?? 0) < 0 ? "text-red-600" : "text-gray-500"}`}>
                                    Due {formatDate(task.dueDate)}
                                  </span>
                                )}
                                {task.assignedTo && (
                                  <span className="text-xs text-gray-400">→ {task.assignedTo.name}</span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <PriorityBadge priority={task.priority} />
                              <TaskStatusBadge status={task.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Notes Tab */}
              <TabsContent value="notes">
                <Card>
                  <CardContent className="p-4">
                    {matter.notes.length === 0 ? (
                      <p className="text-sm text-gray-500">No notes yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {matter.notes.map(note => (
                          <div key={note.id} className={`rounded-lg p-3 ${note.isPinned ? "bg-amber-50 border border-amber-200" : "bg-gray-50"}`}>
                            {note.isPinned && <span className="text-xs font-medium text-amber-700 mb-1 block">📌 Pinned</span>}
                            <p className="text-sm text-gray-800 whitespace-pre-wrap">{note.content}</p>
                            <p className="text-xs text-gray-400 mt-1.5">
                              {note.author?.name ?? "Unknown"} · {formatDateTime(note.createdAt)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <span className="text-xs text-gray-500">{label}</span>
      <p className="text-sm font-medium text-gray-900">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "success" | "warning" | "info" | "secondary" }> = {
    INTAKE: { label: "Intake", variant: "info" },
    ANALYSIS: { label: "Analysis", variant: "warning" },
    ACTIVE: { label: "Active", variant: "success" },
    PENDING_IRS: { label: "Pending IRS", variant: "warning" },
    PENDING_CLIENT: { label: "Pending Client", variant: "warning" },
    IN_APPEALS: { label: "In Appeals", variant: "info" },
    TAX_COURT: { label: "Tax Court", variant: "info" },
    RESOLVED: { label: "Resolved", variant: "success" },
    CLOSED: { label: "Closed", variant: "secondary" },
  };
  const s = map[status] ?? { label: status, variant: "secondary" as const };
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, { label: string; variant: "destructive" | "warning" | "secondary" | "outline" }> = {
    URGENT: { label: "Urgent", variant: "destructive" },
    HIGH: { label: "High", variant: "warning" },
    MEDIUM: { label: "Medium", variant: "secondary" },
    LOW: { label: "Low", variant: "outline" },
  };
  const p = map[priority] ?? { label: priority, variant: "secondary" as const };
  return <Badge variant={p.variant}>{p.label}</Badge>;
}

function TaskStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "info" | "warning" | "success" | "secondary" }> = {
    PENDING: { label: "Pending", variant: "secondary" },
    IN_PROGRESS: { label: "In Progress", variant: "warning" },
    COMPLETED: { label: "Done", variant: "success" },
    CANCELLED: { label: "Cancelled", variant: "secondary" },
  };
  const s = map[status] ?? { label: status, variant: "secondary" as const };
  return <Badge variant={s.variant} className="text-xs">{s.label}</Badge>;
}

function DirectionBadge({ direction }: { direction: string }) {
  return (
    <Badge variant={direction === "INBOUND" ? "info" : "success"} className="text-xs">
      {direction === "INBOUND" ? "← Inbound" : "→ Outbound"}
    </Badge>
  );
}
