"use client";
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { AlertTriangle, Check, Clock } from "lucide-react";
import {
  contactDisplayName, formatDate, deadlineUrgency, daysUntil, DEADLINE_TYPES,
} from "@/lib/utils";

interface Deadline {
  id: string;
  type: string;
  title: string;
  description?: string;
  dueDate: string;
  taxYear?: string;
  isCompleted: boolean;
  isCritical: boolean;
  matter: {
    id: string;
    matterNumber: string;
    title: string;
    contact: { type: string; firstName?: string; lastName?: string; businessName?: string };
  };
}

export default function DeadlinesPage() {
  const searchParams = useSearchParams();
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [filter, setFilter] = useState(searchParams.get("filter") ?? "active");
  const [loading, setLoading] = useState(true);

  const fetchDeadlines = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ filter });
    const res = await fetch(`/api/deadlines?${params}`);
    setDeadlines(await res.json());
    setLoading(false);
  }, [filter]);

  useEffect(() => { fetchDeadlines(); }, [fetchDeadlines]);

  async function markComplete(id: string) {
    await fetch(`/api/deadlines/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isCompleted: true }),
    });
    fetchDeadlines();
  }

  const grouped = deadlines.reduce((acc, d) => {
    const urgency = deadlineUrgency(d.dueDate);
    if (!acc[urgency]) acc[urgency] = [];
    acc[urgency].push(d);
    return acc;
  }, {} as Record<string, Deadline[]>);

  const urgencyOrder = ["overdue", "critical", "warning", "ok"];

  return (
    <div>
      <Header
        title="Deadlines"
        subtitle="Track all statutes, filings, and response deadlines"
      />

      <div className="p-6 space-y-4">
        <div className="flex gap-3">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">All Active</SelectItem>
              <SelectItem value="overdue">Overdue Only</SelectItem>
              <SelectItem value="upcoming">Next 30 Days</SelectItem>
            </SelectContent>
          </Select>
          <div className="text-sm text-gray-500 flex items-center">
            {deadlines.length} deadline{deadlines.length !== 1 ? "s" : ""}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading…</div>
        ) : deadlines.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              No deadlines found for the selected filter.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {urgencyOrder
              .filter(u => grouped[u]?.length > 0)
              .map(urgency => (
                <div key={urgency}>
                  <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${
                    urgency === "overdue" ? "text-red-700" :
                    urgency === "critical" ? "text-orange-700" :
                    urgency === "warning" ? "text-yellow-700" : "text-gray-700"
                  }`}>
                    {urgency === "overdue" && <AlertTriangle className="h-4 w-4" />}
                    {urgency === "critical" && <Clock className="h-4 w-4" />}
                    {urgency === "overdue" ? "OVERDUE" :
                     urgency === "critical" ? "Due Within 7 Days" :
                     urgency === "warning" ? "Due Within 30 Days" : "Upcoming"}
                    <span className="font-normal text-gray-500">({grouped[urgency].length})</span>
                  </h3>
                  <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100 overflow-hidden">
                    {grouped[urgency].map(d => {
                      const days = daysUntil(d.dueDate);
                      const deadlineType = DEADLINE_TYPES.find(t => t.value === d.type);
                      return (
                        <div key={d.id} className="flex items-center gap-4 px-4 py-3">
                          <div className={`w-1.5 h-12 rounded-full flex-shrink-0 ${
                            urgency === "overdue" ? "bg-red-500" :
                            urgency === "critical" ? "bg-orange-400" :
                            urgency === "warning" ? "bg-yellow-400" : "bg-green-400"
                          }`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <p className="text-sm font-medium text-gray-900">{d.title}</p>
                              {d.isCritical && <Badge variant="critical" className="text-xs">Critical</Badge>}
                              <Badge variant="secondary" className="text-xs">{deadlineType?.label ?? d.type}</Badge>
                              {d.taxYear && <Badge variant="outline" className="text-xs">{d.taxYear}</Badge>}
                            </div>
                            <Link href={`/matters/${d.matter.id}`} className="text-xs text-blue-900 hover:underline">
                              {contactDisplayName(d.matter.contact)} · {d.matter.matterNumber} — {d.matter.title}
                            </Link>
                            {d.description && <p className="text-xs text-gray-500 mt-0.5">{d.description}</p>}
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className={`text-sm font-semibold ${
                              urgency === "overdue" ? "text-red-600" :
                              urgency === "critical" ? "text-orange-600" :
                              urgency === "warning" ? "text-yellow-600" : "text-gray-600"
                            }`}>
                              {formatDate(d.dueDate)}
                            </p>
                            <p className="text-xs text-gray-400">
                              {days !== null && (days < 0
                                ? `${Math.abs(days)} days overdue`
                                : days === 0 ? "Today"
                                : `${days} days left`)}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => markComplete(d.id)}
                            title="Mark complete"
                            className="flex-shrink-0 text-green-700 hover:bg-green-50"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
