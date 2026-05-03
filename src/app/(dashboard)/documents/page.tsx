"use client";
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { FileText, Download, Trash2 } from "lucide-react";
import { formatDate, DOCUMENT_CATEGORIES, contactDisplayName } from "@/lib/utils";

interface Document {
  id: string;
  name: string;
  category: string;
  fileName: string;
  filePath: string;
  fileSize?: number;
  fileType?: string;
  taxYear?: string;
  docDate?: string;
  createdAt: string;
  uploadedBy?: { name: string } | null;
  matter: {
    id: string;
    matterNumber: string;
    title: string;
    contact: { type: string; firstName?: string; lastName?: string; businessName?: string };
  };
}

function formatBytes(bytes?: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentsPage() {
  const searchParams = useSearchParams();
  const [docs, setDocs] = useState<Document[]>([]);
  const [category, setCategory] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const matterId = searchParams.get("matterId");

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (matterId) params.set("matterId", matterId);
    if (category !== "ALL") params.set("category", category);
    const res = await fetch(`/api/documents?${params}`);
    setDocs(await res.json());
    setLoading(false);
  }, [matterId, category]);

  useEffect(() => { fetchDocs(); }, [fetchDocs]);

  async function deleteDoc(id: string) {
    if (!confirm("Delete this document? This cannot be undone.")) return;
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    fetchDocs();
  }

  // Group by category
  const grouped = docs.reduce((acc, d) => {
    if (!acc[d.category]) acc[d.category] = [];
    acc[d.category].push(d);
    return acc;
  }, {} as Record<string, Document[]>);

  return (
    <div>
      <Header title="Documents" subtitle="All uploaded files organized by category" />
      <div className="p-6 space-y-4">
        <div className="flex gap-3 flex-wrap">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Categories</SelectItem>
              {DOCUMENT_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
          {matterId && (
            <Link href="/documents">
              <Button variant="outline" size="sm">Show All Matters</Button>
            </Link>
          )}
          <span className="text-sm text-gray-500 flex items-center">{docs.length} documents</span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading…</div>
        ) : docs.length === 0 ? (
          <Card><CardContent className="py-12 text-center text-gray-500">No documents found.</CardContent></Card>
        ) : (
          <div className="space-y-6">
            {DOCUMENT_CATEGORIES
              .filter(cat => grouped[cat.value]?.length > 0)
              .map(cat => (
                <div key={cat.value}>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-900" />
                    {cat.label}
                    <span className="font-normal text-gray-400">({grouped[cat.value].length})</span>
                  </h3>
                  <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100 overflow-hidden">
                    {grouped[cat.value].map(doc => (
                      <div key={doc.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
                        <FileText className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Link href={`/matters/${doc.matter.id}`} className="text-xs text-blue-900 hover:underline">
                              {contactDisplayName(doc.matter.contact)} · {doc.matter.matterNumber}
                            </Link>
                            {doc.taxYear && <Badge variant="secondary" className="text-xs">{doc.taxYear}</Badge>}
                            <span className="text-xs text-gray-400">{formatBytes(doc.fileSize)}</span>
                            <span className="text-xs text-gray-400">
                              {doc.uploadedBy?.name ?? "Unknown"} · {formatDate(doc.createdAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <a href={doc.filePath} target="_blank" rel="noopener noreferrer">
                            <Button variant="ghost" size="icon" title="Download">
                              <Download className="h-4 w-4" />
                            </Button>
                          </a>
                          <Button variant="ghost" size="icon" title="Delete" onClick={() => deleteDoc(doc.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
