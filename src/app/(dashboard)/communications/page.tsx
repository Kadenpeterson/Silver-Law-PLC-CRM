"use client";
import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { contactDisplayName, formatDate, formatDateTime } from "@/lib/utils";

interface Communication {
  id: string;
  type: string;
  direction: string;
  party: string;
  subject: string;
  summary: string;
  date: string;
  irsForm?: string;
  irsRepName?: string;
  createdAt: string;
  createdBy?: { name: string } | null;
  matter: {
    id: string;
    matterNumber: string;
    title: string;
    contact: { type: string; firstName?: string; lastName?: string; businessName?: string };
  };
}

export default function CommunicationsPage() {
  const [comms, setComms] = useState<Communication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/communications")
      .then(r => r.json())
      .then(data => { setComms(data); setLoading(false); });
  }, []);

  return (
    <div>
      <Header title="Communications" subtitle="All IRS and client communications across matters" />
      <div className="p-6 space-y-4">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading…</div>
        ) : comms.length === 0 ? (
          <Card><CardContent className="py-12 text-center text-gray-500">No communications logged yet.</CardContent></Card>
        ) : (
          <div className="space-y-3">
            {comms.map(c => (
              <div key={c.id} className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={c.direction === "INBOUND" ? "info" : "success"} className="text-xs">
                      {c.direction === "INBOUND" ? "← Inbound" : "→ Outbound"}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">{c.party}</Badge>
                    <Badge variant="outline" className="text-xs">{c.type.replace("_", " ")}</Badge>
                    {c.irsForm && <Badge variant="warning" className="text-xs">{c.irsForm}</Badge>}
                  </div>
                  <span className="text-sm text-gray-500 flex-shrink-0">{formatDate(c.date)}</span>
                </div>
                <p className="text-sm font-medium text-gray-900 mt-2">{c.subject}</p>
                <p className="text-sm text-gray-600 mt-0.5">{c.summary}</p>
                <div className="flex items-center justify-between mt-2">
                  <Link href={`/matters/${c.matter.id}`} className="text-xs text-blue-900 hover:underline">
                    {contactDisplayName(c.matter.contact)} · {c.matter.matterNumber}
                  </Link>
                  <span className="text-xs text-gray-400">
                    {c.createdBy?.name ?? "Unknown"} · {formatDateTime(c.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
