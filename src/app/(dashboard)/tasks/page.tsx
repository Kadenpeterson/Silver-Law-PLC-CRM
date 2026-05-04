"use client";
import { useState, useEffect, useCallback } from "react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { Plus, Check } from "lucide-react";
import { formatDate, daysUntil, PRIORITIES, contactDisplayName } from "@/lib/utils";

interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: string;
  status: string;
  assignedTo?: { id: string; name: string } | null;
  createdBy?: { id: string; name: string } | null;
  matter?: {
    id: string;
    matterNumber: string;
    title: string;
    contact: { type: string; firstName?: string; lastName?: string; businessName?: string };
  } | null;
}

interface StaffUser { id: string; name: string; }
interface Matter { id: string; matterNumber: string; title: string; }

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [matters, setMatters] = useState<Matter[]>([]);
  const [filter, setFilter] = useState("active");
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter === "completed") params.set("status", "COMPLETED");
    const res = await fetch(`/api/tasks?${params}`);
    setTasks(await res.json());
    setLoading(false);
  }, [filter]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  useEffect(() => {
    fetch("/api/users").then(r => r.json()).then(setStaff);
    fetch("/api/matters").then(r => r.json()).then(setMatters);
  }, []);

  async function markComplete(id: string) {
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "COMPLETED" }),
    });
    fetchTasks();
  }

  const priorityVariant = (p: string) => ({
    URGENT: "destructive" as const,
    HIGH: "warning" as const,
    MEDIUM: "secondary" as const,
    LOW: "outline" as const,
  }[p] ?? "secondary" as const);

  return (
    <div>
      <Header
        title="Tasks"
        subtitle="Track work items across all matters"
        actions={
          <Button onClick={() => setShowNew(true)}><Plus className="h-4 w-4" /> New Task</Button>
        }
      />

      <div className="p-6 space-y-4">
        <div className="flex gap-3">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active Tasks</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-sm text-gray-500 flex items-center">{tasks.length} tasks</span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading…</div>
        ) : tasks.length === 0 ? (
          <Card><CardContent className="py-12 text-center text-gray-500">No tasks found.</CardContent></Card>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100 overflow-hidden">
            {tasks.map(t => {
              const days = daysUntil(t.dueDate);
              const overdue = days !== null && days < 0;
              return (
                <div key={t.id} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50">
                  {filter !== "completed" && (
                    <Button
                      variant="ghost" size="icon"
                      onClick={() => markComplete(t.id)}
                      title="Mark complete"
                      className="flex-shrink-0 text-gray-400 hover:text-green-700 hover:bg-green-50"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{t.title}</p>
                    {t.description && <p className="text-xs text-gray-500 mt-0.5 truncate">{t.description}</p>}
                    {t.matter && (
                      <Link href={`/matters/${t.matter.id}`} className="text-xs text-blue-900 hover:underline mt-0.5 block">
                        {contactDisplayName(t.matter.contact)} · {t.matter.matterNumber}
                      </Link>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant={priorityVariant(t.priority)} className="text-xs">{t.priority}</Badge>
                    {t.dueDate && (
                      <span className={`text-xs ${overdue ? "text-red-600 font-medium" : "text-gray-500"}`}>
                        {overdue ? `${Math.abs(days!)}d overdue` : formatDate(t.dueDate)}
                      </span>
                    )}
                    {t.assignedTo && <span className="text-xs text-gray-500">{t.assignedTo.name}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <NewTaskDialog
        open={showNew}
        onClose={() => setShowNew(false)}
        onCreated={() => { setShowNew(false); fetchTasks(); }}
        staff={staff}
        matters={matters}
      />
    </div>
  );
}

function NewTaskDialog({
  open, onClose, onCreated, staff, matters,
}: {
  open: boolean; onClose: () => void; onCreated: () => void;
  staff: StaffUser[]; matters: Matter[];
}) {
  const [form, setForm] = useState({
    title: "", description: "", matterId: "", assignedToId: "",
    dueDate: "", priority: "MEDIUM",
  });
  const [saving, setSaving] = useState(false);

  function set(field: string, value: string) { setForm(f => ({ ...f, [field]: value })); }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        matterId: form.matterId || undefined,
        assignedToId: form.assignedToId || undefined,
        dueDate: form.dueDate || undefined,
      }),
    });
    setSaving(false);
    setForm({ title: "", description: "", matterId: "", assignedToId: "", dueDate: "", priority: "MEDIUM" });
    onCreated();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>New Task</DialogTitle></DialogHeader>
        <form onSubmit={save} className="space-y-3">
          <div className="space-y-1.5">
            <Label>Task Title *</Label>
            <Input value={form.title} onChange={e => set("title", e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={v => set("priority", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Due Date</Label>
              <Input type="date" value={form.dueDate} onChange={e => set("dueDate", e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Assigned To</Label>
              <Select value={form.assignedToId} onValueChange={v => set("assignedToId", v)}>
                <SelectTrigger><SelectValue placeholder="Select person" /></SelectTrigger>
                <SelectContent>
                  {staff.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Matter</Label>
              <Select value={form.matterId} onValueChange={v => set("matterId", v)}>
                <SelectTrigger><SelectValue placeholder="Select matter" /></SelectTrigger>
                <SelectContent>
                  {matters.map(m => (
                    <SelectItem key={m.id} value={m.id}>{m.matterNumber} – {m.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={e => set("description", e.target.value)} rows={2} />
          </div>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Create Task"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
