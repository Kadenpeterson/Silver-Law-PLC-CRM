"use client";
import { useState, useEffect, useCallback } from "react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { Plus, Search, User } from "lucide-react";
import { contactDisplayName, MATTER_TYPES, MATTER_STATUSES, PRIORITIES, formatDate } from "@/lib/utils";

interface Matter {
  id: string;
  matterNumber: string;
  title: string;
  type: string;
  status: string;
  priority: string;
  openDate: string;
  contact: { id: string; type: string; firstName?: string; lastName?: string; businessName?: string };
  assignedTo?: { id: string; name: string } | null;
  _count: { documents: number; deadlines: number; tasks: number };
}

interface Contact { id: string; type: string; firstName?: string; lastName?: string; businessName?: string; }
interface StaffUser { id: string; name: string; role: string; }

export default function MattersPage() {
  const [matters, setMatters] = useState<Matter[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);

  const fetchMatters = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (typeFilter !== "ALL") params.set("type", typeFilter);
    const res = await fetch(`/api/matters?${params}`);
    setMatters(await res.json());
    setLoading(false);
  }, [search, statusFilter, typeFilter]);

  useEffect(() => { fetchMatters(); }, [fetchMatters]);

  useEffect(() => {
    fetch("/api/contacts").then(r => r.json()).then(setContacts);
    fetch("/api/users").then(r => r.json()).then(setStaff);
  }, []);

  const statusVariant = (s: string) => {
    const map: Record<string, "success" | "warning" | "info" | "secondary"> = {
      ACTIVE: "success", INTAKE: "info", ANALYSIS: "warning",
      PENDING_IRS: "warning", PENDING_CLIENT: "warning",
      IN_APPEALS: "info", TAX_COURT: "info",
      RESOLVED: "success", CLOSED: "secondary",
    };
    return map[s] ?? "secondary";
  };

  const priorityColor = (p: string) => {
    const map: Record<string, string> = {
      URGENT: "text-red-600 font-bold", HIGH: "text-orange-600 font-semibold",
      MEDIUM: "text-gray-600", LOW: "text-gray-400",
    };
    return map[p] ?? "text-gray-600";
  };

  return (
    <div>
      <Header
        title="Matters"
        subtitle={`${matters.length} matter${matters.length !== 1 ? "s" : ""}`}
        actions={
          <Button onClick={() => setShowNew(true)}>
            <Plus className="h-4 w-4" /> New Matter
          </Button>
        }
      />

      <div className="p-6 space-y-4">
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input placeholder="Search matters…" className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              {MATTER_STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Types</SelectItem>
              {MATTER_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading…</div>
        ) : matters.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              No matters found.
            </CardContent>
          </Card>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Matter</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opened</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {matters.map((m) => {
                  const matterType = MATTER_TYPES.find(t => t.value === m.type);
                  return (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <Link href={`/matters/${m.id}`} className="group">
                          <p className="text-sm font-medium text-gray-900 group-hover:text-blue-900">{m.title}</p>
                          <p className={`text-xs ${priorityColor(m.priority)}`}>{m.matterNumber} · {m.priority}</p>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-gray-400" />
                          <Link href={`/contacts/${m.contact.id}`} className="text-sm text-gray-700 hover:text-blue-900">
                            {contactDisplayName(m.contact)}
                          </Link>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="info" className="text-xs">{matterType?.label ?? m.type}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusVariant(m.status)} className="text-xs">
                          {MATTER_STATUSES.find(s => s.value === m.status)?.label ?? m.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {m.assignedTo?.name ?? <span className="text-gray-400">Unassigned</span>}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{formatDate(m.openDate)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <NewMatterDialog
        open={showNew}
        onClose={() => setShowNew(false)}
        onCreated={() => { setShowNew(false); fetchMatters(); }}
        contacts={contacts}
        staff={staff}
      />
    </div>
  );
}

function NewMatterDialog({
  open, onClose, onCreated, contacts, staff,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  contacts: Contact[];
  staff: StaffUser[];
}) {
  const [form, setForm] = useState({
    title: "", type: "", contactId: "", assignedToId: "",
    description: "", priority: "MEDIUM", taxYears: "", irsIdNumber: "",
    retainerAmount: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch("/api/matters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        assignedToId: form.assignedToId || undefined,
        retainerAmount: form.retainerAmount ? parseFloat(form.retainerAmount) : undefined,
      }),
    });
    if (res.ok) {
      onCreated();
      setForm({ title: "", type: "", contactId: "", assignedToId: "",
        description: "", priority: "MEDIUM", taxYears: "", irsIdNumber: "", retainerAmount: "" });
    } else {
      const err = await res.json();
      setError(typeof err.error === "string" ? err.error : "Failed to create matter.");
    }
    setSaving(false);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>New Matter</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Matter Title *</Label>
            <Input value={form.title} onChange={e => set("title", e.target.value)} required placeholder="e.g. Smith - 2021 IRS Audit" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Matter Type *</Label>
              <Select value={form.type} onValueChange={v => set("type", v)} required>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {MATTER_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={v => set("priority", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Client *</Label>
              <Select value={form.contactId} onValueChange={v => set("contactId", v)} required>
                <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
                <SelectContent>
                  {contacts.map(c => (
                    <SelectItem key={c.id} value={c.id}>{contactDisplayName(c)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Assigned To</Label>
              <Select value={form.assignedToId} onValueChange={v => set("assignedToId", v)}>
                <SelectTrigger><SelectValue placeholder="Select attorney/EA" /></SelectTrigger>
                <SelectContent>
                  {staff.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Tax Years</Label>
              <Input value={form.taxYears} onChange={e => set("taxYears", e.target.value)} placeholder="e.g. 2020, 2021, 2022" />
            </div>
            <div className="space-y-1.5">
              <Label>IRS ID / Audit Number</Label>
              <Input value={form.irsIdNumber} onChange={e => set("irsIdNumber", e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Retainer Amount ($)</Label>
            <Input type="number" step="0.01" value={form.retainerAmount} onChange={e => set("retainerAmount", e.target.value)} placeholder="0.00" />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={e => set("description", e.target.value)} rows={3} placeholder="Brief description of the matter…" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving || !form.type || !form.contactId}>
              {saving ? "Creating…" : "Create Matter"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
