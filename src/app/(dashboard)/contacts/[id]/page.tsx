import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/Header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { contactDisplayName, formatDate, MATTER_TYPES } from "@/lib/utils";
import { Phone, Mail, MapPin, Building2, User, Briefcase } from "lucide-react";

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      referralSource: true,
      matters: {
        include: { assignedTo: { select: { name: true } } },
        orderBy: { openDate: "desc" },
      },
    },
  });

  if (!contact) notFound();

  const displayName = contactDisplayName(contact);

  return (
    <div>
      <Header
        title={displayName}
        subtitle={contact.type === "BUSINESS" ? "Business" : "Individual Client"}
      />

      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Info */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {contact.type === "BUSINESS"
                  ? <Building2 className="h-4 w-4" />
                  : <User className="h-4 w-4" />}
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {contact.type === "INDIVIDUAL" && (
                <>
                  <InfoRow label="Full Name" value={displayName} />
                  {contact.ssn && <InfoRow label="SSN (last 4)" value={`***-**-${contact.ssn}`} />}
                </>
              )}
              {contact.type === "BUSINESS" && (
                <>
                  <InfoRow label="Business Name" value={contact.businessName} />
                  {contact.ein && <InfoRow label="EIN" value={contact.ein} />}
                </>
              )}
              {contact.email && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Mail className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                  <a href={`mailto:${contact.email}`} className="hover:text-blue-900">{contact.email}</a>
                </div>
              )}
              {contact.phone && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Phone className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                  <a href={`tel:${contact.phone}`} className="hover:text-blue-900">{contact.phone}</a>
                </div>
              )}
              {contact.cellPhone && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Phone className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                  <span>{contact.cellPhone} (cell)</span>
                </div>
              )}
              {(contact.address1 || contact.city) && (
                <div className="flex items-start gap-2 text-gray-700">
                  <MapPin className="h-3.5 w-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    {contact.address1 && <div>{contact.address1}</div>}
                    {contact.address2 && <div>{contact.address2}</div>}
                    <div>{[contact.city, contact.state, contact.zip].filter(Boolean).join(", ")}</div>
                  </div>
                </div>
              )}
              {contact.referralSource && (
                <InfoRow label="Referral Source" value={contact.referralSource.name} />
              )}
              <InfoRow label="Client Since" value={formatDate(contact.createdAt)} />
            </CardContent>
          </Card>

          {contact.notes && (
            <Card>
              <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{contact.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Matters */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  Matters ({contact.matters.length})
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {contact.matters.length === 0 ? (
                <p className="text-sm text-gray-500 px-6 pb-4">No matters yet.</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {contact.matters.map((m) => {
                    const matterType = MATTER_TYPES.find(t => t.value === m.type);
                    return (
                      <Link
                        key={m.id}
                        href={`/matters/${m.id}`}
                        className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{m.title}</p>
                          <p className="text-xs text-gray-500">
                            {m.matterNumber} · Opened {formatDate(m.openDate)}
                            {m.assignedTo && ` · ${m.assignedTo.name}`}
                          </p>
                        </div>
                        <div className="text-right space-y-1">
                          <Badge variant="info" className="text-xs block">{matterType?.label ?? m.type}</Badge>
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

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <span className="text-xs text-gray-500">{label}</span>
      <p className="text-sm text-gray-900 font-medium">{value}</p>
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
    IN_APPEALS: { label: "Appeals", variant: "info" },
    TAX_COURT: { label: "Tax Court", variant: "info" },
    RESOLVED: { label: "Resolved", variant: "success" },
    CLOSED: { label: "Closed", variant: "secondary" },
  };
  const s = map[status] ?? { label: status, variant: "secondary" as const };
  return <Badge variant={s.variant} className="text-xs">{s.label}</Badge>;
}
