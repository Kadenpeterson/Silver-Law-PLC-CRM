import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, differenceInDays } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  return format(new Date(date), "MM/dd/yyyy");
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  return format(new Date(date), "MM/dd/yyyy h:mm a");
}

export function timeAgo(date: Date | string | null | undefined): string {
  if (!date) return "—";
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function daysUntil(date: Date | string | null | undefined): number | null {
  if (!date) return null;
  return differenceInDays(new Date(date), new Date());
}

export function deadlineUrgency(dueDate: Date | string): "overdue" | "critical" | "warning" | "ok" {
  const days = daysUntil(dueDate);
  if (days === null) return "ok";
  if (days < 0) return "overdue";
  if (days <= 7) return "critical";
  if (days <= 30) return "warning";
  return "ok";
}

export function generateMatterNumber(sequence: number): string {
  const year = new Date().getFullYear();
  return `SLP-${year}-${String(sequence).padStart(4, "0")}`;
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

export function contactDisplayName(contact: {
  type: string;
  firstName?: string | null;
  lastName?: string | null;
  businessName?: string | null;
}): string {
  if (contact.type === "BUSINESS") return contact.businessName ?? "Unknown Business";
  return [contact.firstName, contact.lastName].filter(Boolean).join(" ") || "Unknown Contact";
}

export const MATTER_TYPES = [
  { value: "IRS_AUDIT", label: "IRS Audit" },
  { value: "COLLECTIONS", label: "Collections" },
  { value: "APPEALS", label: "Appeals" },
  { value: "LIENS", label: "Liens" },
  { value: "LEVIES", label: "Levies" },
  { value: "CDP_APPEAL", label: "CDP Appeal" },
  { value: "CDP_EH_APPEAL", label: "CDP-EH Appeal" },
  { value: "PENALTY_ABATEMENT", label: "Penalty Abatement" },
  { value: "TAX_COURT", label: "Tax Court" },
  { value: "FOIA_REQUEST", label: "FOIA Request" },
  { value: "INNOCENT_SPOUSE", label: "Innocent Spouse" },
  { value: "ERC_CLAIM", label: "ERC Claim" },
  { value: "PENALTY_ABATEMENT_PROTEST", label: "Penalty Abatement Protest" },
  { value: "ERC_CLAIM_PROTEST", label: "ERC Claim Protest" },
] as const;

export const MATTER_STATUSES = [
  { value: "INTAKE", label: "Intake" },
  { value: "ANALYSIS", label: "Analysis" },
  { value: "ACTIVE", label: "Active" },
  { value: "PENDING_IRS", label: "Pending IRS" },
  { value: "PENDING_CLIENT", label: "Pending Client" },
  { value: "IN_APPEALS", label: "In Appeals" },
  { value: "TAX_COURT", label: "Tax Court" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
] as const;

export const DEADLINE_TYPES = [
  { value: "RESPONSE_DEADLINE", label: "Response Deadline" },
  { value: "CSED", label: "Collection Statute Expiration (CSED)" },
  { value: "ASED", label: "Assessment Statute Expiration (ASED)" },
  { value: "RSED", label: "Refund Statute Expiration (RSED)" },
  { value: "FILING_DEADLINE", label: "Filing Deadline" },
  { value: "PROTEST_DEADLINE", label: "Protest Deadline" },
  { value: "CDP_FILING_DEADLINE", label: "CDP Filing Deadline" },
  { value: "TAX_COURT_DEADLINE", label: "Tax Court Deadline" },
  { value: "APPEALS_DEADLINE", label: "Appeals Deadline" },
  { value: "POA_EXPIRATION", label: "POA Expiration" },
  { value: "OTHER", label: "Other" },
] as const;

export const DOCUMENT_CATEGORIES = [
  { value: "IRS_COMMUNICATIONS", label: "Communications with IRS" },
  { value: "CLIENT_COMMUNICATIONS", label: "Communications with Client" },
  { value: "ACCOUNT_TRANSCRIPTS", label: "Account Transcripts" },
  { value: "POWERS_OF_ATTORNEY", label: "Powers of Attorney" },
  { value: "REPRESENTATION_INTAKE", label: "Representation & Intake" },
  { value: "TAX_RETURNS", label: "Tax Returns" },
  { value: "COURT_FILINGS", label: "Court Filings" },
  { value: "FOIA", label: "FOIA" },
  { value: "NOTICES", label: "Notices" },
  { value: "FINANCIAL_RECORDS", label: "Financial Records" },
  { value: "GENERAL", label: "General Documents" },
] as const;

export const USER_ROLES = [
  { value: "ADMIN", label: "Administrator" },
  { value: "ATTORNEY", label: "Attorney" },
  { value: "ENROLLED_AGENT", label: "Enrolled Agent" },
  { value: "LEGAL_ASSISTANT", label: "Legal Assistant" },
] as const;

export const PRIORITIES = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
] as const;

export const TASK_STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

export const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA",
  "HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
] as const;
