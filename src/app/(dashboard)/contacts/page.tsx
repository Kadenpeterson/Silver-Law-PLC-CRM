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
import { Plus, Search, User, Building2, Phone, Mail } from "lucide-react";
import { contactDisplayName, US_STATES } from "@/lib/utils";

interface Contact {
  id: string;
  type: string;
  firstName?: string;
  lastName?: string;
  businessName?: string;
  email?: string;
  phone?: string;
  city?: string;
  state?: string;
  isActive: boolean;
  _count: { matters: number };
  referralSource?: { name: string } | null;
}

interface ReferralSource { id: string; name: string; }

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [referralSources, setReferralSources] = useState<ReferralSource[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (typeFilter !== "ALL") params.set("type", typeFilter);
    const res = await fetch(`/api/contacts?${params}`);
    const data = await res.json();
    setContacts(data);
    setLoading(false);
  }, [search, typeFilter]);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  useEffect(() => {
    fetch("/api/referral-sources").then(r => r.json()).then(setReferralSources);
  }, []);

  return (
    <div>
      <Header
        title="Contacts"
        subtitle="Clients, businesses, and referral sources"
        actions={
          <Button onClick={() => setShowNew(true)}>
            <Plus className="h-4 w-4" /> New Contact
          </Button>
        }
      />

      <div className="p-6 space-y-4">
        <div className="flex gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search contacts…"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Types</SelectItem>
              <SelectItem value="INDIVIDUAL">Individual</SelectItem>
              <SelectItem value="BUSINESS">Business</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading…</div>
        ) : contacts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              No contacts found. Add your first client to get started.
            </CardContent>
          </Card>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Info</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Referral</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Matters</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {contacts.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link href={`/contacts/${c.id}`} className="flex items-center gap-2 group">
                        <div className="flex-shrink-0 rounded-full bg-blue-100 p-1.5">
                          {c.type === "BUSINESS"
                            ? <Building2 className="h-3.5 w-3.5 text-blue-700" />
                            : <User className="h-3.5 w-3.5 text-blue-700" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 group-hover:text-blue-900">
                            {contactDisplayName(c)}
                          </p>
                          <Badge variant={c.type === "BUSINESS" ? "info" : "secondary"} className="text-xs">
                            {c.type === "BUSINESS" ? "Business" : "Individual"}
                          </Badge>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-gray-600 space-y-0.5">
                        {c.email && <div className="flex items-center gap-1"><Mail className="h-3 w-3" />{c.email}</div>}
                        {c.phone && <div className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</div>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {[c.city, c.state].filter(Boolean).join(", ") || "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {c.referralSource?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant="secondary">{c._count.matters}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <NewContactDialog
        open={showNew}
        onClose={() => setShowNew(false)}
        onCreated={() => { setShowNew(false); fetchContacts(); }}
        referralSources={referralSources}
      />
    </div>
  );
}

function NewContactDialog({
  open, onClose, onCreated, referralSources,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  referralSources: ReferralSource[];
}) {
  const [type, setType] = useState("INDIVIDUAL");
  const [form, setForm] = useState({
    firstName: "", lastName: "", businessName: "", ein: "", ssn: "",
    email: "", phone: "", cellPhone: "", address1: "", city: "", state: "", zip: "",
    referralSourceId: "", notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, ...form, referralSourceId: form.referralSourceId || undefined }),
    });
    if (res.ok) {
      onCreated();
      setForm({ firstName: "", lastName: "", businessName: "", ein: "", ssn: "",
        email: "", phone: "", cellPhone: "", address1: "", city: "", state: "", zip: "",
        referralSourceId: "", notes: "" });
    } else {
      setError("Failed to create contact.");
    }
    setSaving(false);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Contact</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Contact Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="INDIVIDUAL">Individual</SelectItem>
                <SelectItem value="BUSINESS">Business</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {type === "INDIVIDUAL" ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>First Name *</Label>
                <Input value={form.firstName} onChange={e => set("firstName", e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Last Name *</Label>
                <Input value={form.lastName} onChange={e => set("lastName", e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>SSN (last 4)</Label>
                <Input value={form.ssn} onChange={e => set("ssn", e.target.value)} maxLength={4} />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5 col-span-2">
                <Label>Business Name *</Label>
                <Input value={form.businessName} onChange={e => set("businessName", e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>EIN</Label>
                <Input value={form.ein} onChange={e => set("ein", e.target.value)} placeholder="XX-XXXXXXX" />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={e => set("email", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={e => set("phone", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Cell Phone</Label>
              <Input value={form.cellPhone} onChange={e => set("cellPhone", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5 col-span-3">
              <Label>Address</Label>
              <Input value={form.address1} onChange={e => set("address1", e.target.value)} placeholder="Street address" />
            </div>
            <div className="space-y-1.5">
              <Label>City</Label>
              <Input value={form.city} onChange={e => set("city", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>State</Label>
              <Select value={form.state} onValueChange={v => set("state", v)}>
                <SelectTrigger><SelectValue placeholder="State" /></SelectTrigger>
                <SelectContent>
                  {US_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>ZIP</Label>
              <Input value={form.zip} onChange={e => set("zip", e.target.value)} />
            </div>
          </div>

          {referralSources.length > 0 && (
            <div className="space-y-1.5">
              <Label>Referral Source</Label>
              <Select value={form.referralSourceId} onValueChange={v => set("referralSourceId", v)}>
                <SelectTrigger><SelectValue placeholder="Select referral source" /></SelectTrigger>
                <SelectContent>
                  {referralSources.map(rs => <SelectItem key={rs.id} value={rs.id}>{rs.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={e => set("notes", e.target.value)} rows={2} />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Create Contact"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
