"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  MATTER_STATUSES, DEADLINE_TYPES, DOCUMENT_CATEGORIES, PRIORITIES,
} from "@/lib/utils";
import { Plus, MessageSquare, Clock, FileText, StickyNote } from "lucide-react";

interface MatterActionsProps {
  matterId: string;
  currentStatus: string;
}

export function MatterActions({ matterId, currentStatus }: MatterActionsProps) {
  const router = useRouter();
  const [showStatus, setShowStatus] = useState(false);
  const [showDeadline, setShowDeadline] = useState(false);
  const [showComm, setShowComm] = useState(false);
  const [showDoc, setShowDoc] = useState(false);
  const [showNote, setShowNote] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={() => setShowNote(true)}>
        <StickyNote className="h-3.5 w-3.5" /> Note
      </Button>
      <Button variant="outline" size="sm" onClick={() => setShowComm(true)}>
        <MessageSquare className="h-3.5 w-3.5" /> Log Communication
      </Button>
      <Button variant="outline" size="sm" onClick={() => setShowDeadline(true)}>
        <Clock className="h-3.5 w-3.5" /> Add Deadline
      </Button>
      <Button variant="outline" size="sm" onClick={() => setShowDoc(true)}>
        <FileText className="h-3.5 w-3.5" /> Upload Doc
      </Button>
      <Button variant="outline" size="sm" onClick={() => setShowStatus(true)}>
        Update Status
      </Button>

      {/* Status Dialog */}
      <StatusDialog
        open={showStatus}
        onClose={() => setShowStatus(false)}
        matterId={matterId}
        currentStatus={currentStatus}
        onUpdated={() => { setShowStatus(false); router.refresh(); }}
      />

      {/* Deadline Dialog */}
      <DeadlineDialog
        open={showDeadline}
        onClose={() => setShowDeadline(false)}
        matterId={matterId}
        onCreated={() => { setShowDeadline(false); router.refresh(); }}
      />

      {/* Communication Dialog */}
      <CommunicationDialog
        open={showComm}
        onClose={() => setShowComm(false)}
        matterId={matterId}
        onCreated={() => { setShowComm(false); router.refresh(); }}
      />

      {/* Document Upload Dialog */}
      <DocumentDialog
        open={showDoc}
        onClose={() => setShowDoc(false)}
        matterId={matterId}
        onCreated={() => { setShowDoc(false); router.refresh(); }}
      />

      {/* Note Dialog */}
      <NoteDialog
        open={showNote}
        onClose={() => setShowNote(false)}
        matterId={matterId}
        onCreated={() => { setShowNote(false); router.refresh(); }}
      />
    </div>
  );
}

function StatusDialog({
  open, onClose, matterId, currentStatus, onUpdated,
}: {
  open: boolean; onClose: () => void; matterId: string; currentStatus: string; onUpdated: () => void;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await fetch(`/api/matters/${matterId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setSaving(false);
    onUpdated();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Update Matter Status</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {MATTER_STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Update"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeadlineDialog({
  open, onClose, matterId, onCreated,
}: {
  open: boolean; onClose: () => void; matterId: string; onCreated: () => void;
}) {
  const [form, setForm] = useState({
    type: "", title: "", dueDate: "", taxYear: "", description: "", isCritical: false,
  });
  const [saving, setSaving] = useState(false);

  function set(field: string, value: string | boolean) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/deadlines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, matterId }),
    });
    setSaving(false);
    setForm({ type: "", title: "", dueDate: "", taxYear: "", description: "", isCritical: false });
    onCreated();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Add Deadline</DialogTitle></DialogHeader>
        <form onSubmit={save} className="space-y-3">
          <div className="space-y-1.5">
            <Label>Deadline Type *</Label>
            <Select value={form.type} onValueChange={v => set("type", v)} required>
              <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
              <SelectContent>
                {DEADLINE_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Title *</Label>
            <Input value={form.title} onChange={e => set("title", e.target.value)} required placeholder="e.g. Response to CP2000" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Due Date *</Label>
              <Input type="date" value={form.dueDate} onChange={e => set("dueDate", e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Tax Year</Label>
              <Input value={form.taxYear} onChange={e => set("taxYear", e.target.value)} placeholder="e.g. 2022" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={e => set("description", e.target.value)} rows={2} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isCritical} onChange={e => set("isCritical", e.target.checked)} />
            Mark as Critical
          </label>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving || !form.type}>{saving ? "Saving…" : "Add Deadline"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CommunicationDialog({
  open, onClose, matterId, onCreated,
}: {
  open: boolean; onClose: () => void; matterId: string; onCreated: () => void;
}) {
  const [form, setForm] = useState({
    type: "PHONE", direction: "INBOUND", party: "IRS",
    subject: "", summary: "", date: new Date().toISOString().split("T")[0],
    irsForm: "", irsRepName: "", irsTrackingNumber: "",
  });
  const [saving, setSaving] = useState(false);

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/communications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, matterId }),
    });
    setSaving(false);
    onCreated();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Log Communication</DialogTitle></DialogHeader>
        <form onSubmit={save} className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={v => set("type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["PHONE","EMAIL","LETTER","FAX","IN_PERSON"].map(t => (
                    <SelectItem key={t} value={t}>{t.replace("_"," ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Direction</Label>
              <Select value={form.direction} onValueChange={v => set("direction", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="INBOUND">Inbound</SelectItem>
                  <SelectItem value="OUTBOUND">Outbound</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Party</Label>
              <Select value={form.party} onValueChange={v => set("party", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="IRS">IRS</SelectItem>
                  <SelectItem value="CLIENT">Client</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Date *</Label>
              <Input type="date" value={form.date} onChange={e => set("date", e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>IRS Form/Letter</Label>
              <Input value={form.irsForm} onChange={e => set("irsForm", e.target.value)} placeholder="e.g. CP2000, Letter 525" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Subject *</Label>
            <Input value={form.subject} onChange={e => set("subject", e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label>Summary *</Label>
            <Textarea value={form.summary} onChange={e => set("summary", e.target.value)} rows={3} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>IRS Rep Name</Label>
              <Input value={form.irsRepName} onChange={e => set("irsRepName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>IRS Tracking #</Label>
              <Input value={form.irsTrackingNumber} onChange={e => set("irsTrackingNumber", e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Log Communication"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DocumentDialog({
  open, onClose, matterId, onCreated,
}: {
  open: boolean; onClose: () => void; matterId: string; onCreated: () => void;
}) {
  const [category, setCategory] = useState("");
  const [name, setName] = useState("");
  const [taxYear, setTaxYear] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !category) return;
    setSaving(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("matterId", matterId);
    fd.append("category", category);
    fd.append("name", name || file.name);
    if (taxYear) fd.append("taxYear", taxYear);
    await fetch("/api/documents", { method: "POST", body: fd });
    setSaving(false);
    setFile(null); setCategory(""); setName(""); setTaxYear("");
    onCreated();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Upload Document</DialogTitle></DialogHeader>
        <form onSubmit={save} className="space-y-3">
          <div className="space-y-1.5">
            <Label>Category *</Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger><SelectValue placeholder="Select folder" /></SelectTrigger>
              <SelectContent>
                {DOCUMENT_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>File *</Label>
            <Input type="file" required onChange={e => setFile(e.target.files?.[0] ?? null)} />
          </div>
          <div className="space-y-1.5">
            <Label>Display Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Leave blank to use filename" />
          </div>
          <div className="space-y-1.5">
            <Label>Tax Year</Label>
            <Input value={taxYear} onChange={e => setTaxYear(e.target.value)} placeholder="e.g. 2022" />
          </div>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving || !file || !category}>{saving ? "Uploading…" : "Upload"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function NoteDialog({
  open, onClose, matterId, onCreated,
}: {
  open: boolean; onClose: () => void; matterId: string; onCreated: () => void;
}) {
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch(`/api/matters/${matterId}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, isPinned }),
    });
    setSaving(false);
    setContent(""); setIsPinned(false);
    onCreated();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Add Note</DialogTitle></DialogHeader>
        <form onSubmit={save} className="space-y-3">
          <div className="space-y-1.5">
            <Label>Note *</Label>
            <Textarea value={content} onChange={e => setContent(e.target.value)} rows={5} required placeholder="Enter your note…" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isPinned} onChange={e => setIsPinned(e.target.checked)} />
            Pin this note
          </label>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving || !content}>{saving ? "Saving…" : "Add Note"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
