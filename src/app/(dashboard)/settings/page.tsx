import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function SettingsPage() {
  return (
    <div>
      <Header title="Settings" subtitle="System configuration" />
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        <Card>
          <CardHeader><CardTitle>Staff Management</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-3">Add and manage attorneys, enrolled agents, and legal assistants.</p>
            <Link href="/admin/users" className="text-sm text-blue-900 underline">Manage Staff →</Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Referral Sources</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-3">Track where clients are coming from — attorneys, CPAs, marketing, etc.</p>
            <Link href="/admin/referral-sources" className="text-sm text-blue-900 underline">Manage Sources →</Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Database</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              SQLite database at <code className="text-xs bg-gray-100 px-1 rounded">prisma/dev.db</code>.
              Back up this file regularly.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Moving to Web</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              When ready to move to a hosted server, update <code className="text-xs bg-gray-100 px-1 rounded">DATABASE_URL</code> to
              a PostgreSQL connection string and run <code className="text-xs bg-gray-100 px-1 rounded">prisma migrate deploy</code>.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
