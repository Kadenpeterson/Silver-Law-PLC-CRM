import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Briefcase, Clock, Users, CheckSquare, AlertTriangle, Calendar
} from "lucide-react";
import { formatDate, deadlineUrgency, contactDisplayName, MATTER_TYPES } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await auth();

  const [
    totalMatters,
    activeMatters,
    totalContacts,
    openTasks,
    upcomingDeadlines,
    recentMatters,
    overdueDeadlines,
  ] = await Promise.all([
    prisma.matter.count(),
    prisma.matter.count({ where: { status: { notIn: ["CLOSED", "RESOLVED"] } } }),
    prisma.contact.count({ where: { isActive: true } }),
    prisma.task.count({ where: { status: { in: ["PENDING", "IN_PROGRESS"] } } }),
    prisma.deadline.findMany({
      where: {
        isCompleted: false,
        dueDate: { lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
      },
      include: { matter: { include: { contact: true } } },
      orderBy: { dueDate: "asc" },
      take: 10,
    }),
    prisma.matter.findMany({
      include: { contact: true, assignedTo: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.deadline.count({
      where: { isCompleted: false, dueDate: { lt: new Date() } },
    }),
  ]);

  const stats = [
    { label: "Total Matters", value: totalMatters, icon: Briefcase, color: "text-blue-900", bg: "bg-blue-50" },
    { label: "Active Matters", value: activeMatters, icon: Briefcase, color: "text-green-700", bg: "bg-green-50" },
    { label: "Active Clients", value: totalContacts, icon: Users, color: "text-purple-700", bg: "bg-purple-50" },
    { label: "Open Tasks", value: openTasks, icon: CheckSquare, color: "text-orange-700", bg: "bg-orange-50" },
  ];

  return (
    <div>
      <Header
        title={`Good morning, ${session?.user?.name?.split(" ")[0] ?? "Counselor"}`}
        subtitle={new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
      />

      <div className="p-6 space-y-6">
        {/* Overdue alert */}
        {overdueDeadlines > 0 && (
          <div className="flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
            <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <span className="text-sm font-medium text-red-800">
              {overdueDeadlines} deadline{overdueDeadlines > 1 ? "s are" : " is"} overdue.
            </span>
            <Link href="/deadlines?filter=overdue" className="ml-auto text-sm font-medium text-red-700 underline">
              View all
            </Link>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon, color, bg }) => (
            <Card key={label}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{label}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
                  </div>
                  <div className={`${bg} rounded-full p-2.5`}>
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Deadlines */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-900" />
                  Upcoming Deadlines (30 days)
                </CardTitle>
                <Link href="/deadlines">
                  <Button variant="ghost" size="sm">View all</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {upcomingDeadlines.length === 0 ? (
                <p className="text-sm text-gray-500 px-6 pb-4">No upcoming deadlines.</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {upcomingDeadlines.map((d) => {
                    const urgency = deadlineUrgency(d.dueDate);
                    return (
                      <Link
                        key={d.id}
                        href={`/matters/${d.matterId}`}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                      >
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          urgency === "overdue" ? "bg-red-600" :
                          urgency === "critical" ? "bg-orange-500" :
                          urgency === "warning" ? "bg-yellow-500" : "bg-green-500"
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{d.title}</p>
                          <p className="text-xs text-gray-500 truncate">
                            {contactDisplayName(d.matter.contact)} · {d.matter.matterNumber}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className={`text-xs font-medium ${
                            urgency === "overdue" ? "text-red-600" :
                            urgency === "critical" ? "text-orange-600" :
                            urgency === "warning" ? "text-yellow-600" : "text-gray-500"
                          }`}>
                            {formatDate(d.dueDate)}
                          </p>
                          {d.isCritical && (
                            <Badge variant="critical" className="text-xs mt-0.5">Critical</Badge>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Matters */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-900" />
                  Recent Matters
                </CardTitle>
                <Link href="/matters">
                  <Button variant="ghost" size="sm">View all</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {recentMatters.length === 0 ? (
                <p className="text-sm text-gray-500 px-6 pb-4">No matters yet.</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {recentMatters.map((m) => {
                    const matterType = MATTER_TYPES.find((t) => t.value === m.type);
                    return (
                      <Link
                        key={m.id}
                        href={`/matters/${m.id}`}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{m.title}</p>
                          <p className="text-xs text-gray-500">
                            {contactDisplayName(m.contact)} · {m.matterNumber}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0 space-y-1">
                          <Badge variant="info" className="text-xs block">
                            {matterType?.label ?? m.type}
                          </Badge>
                          <StatusBadge status={m.status} />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "success" | "warning" | "info" | "secondary" | "destructive" }> = {
    INTAKE: { label: "Intake", variant: "info" },
    ANALYSIS: { label: "Analysis", variant: "warning" },
    ACTIVE: { label: "Active", variant: "success" },
    PENDING_IRS: { label: "Pending IRS", variant: "warning" },
    PENDING_CLIENT: { label: "Pending Client", variant: "warning" },
    IN_APPEALS: { label: "Appeals", variant: "info" },
    TAX_COURT: { label: "Tax Court", variant: "info" },
    RESOLVED: { label: "Resolved", variant: "success" },
    CLOSED: { label: "Closed", variant: "secondary" },
  };
  const s = map[status] ?? { label: status, variant: "secondary" as const };
  return <Badge variant={s.variant} className="text-xs">{s.label}</Badge>;
}
