export type LeadStatus = "new" | "qualified" | "contacted" | "booked" | "lost";
export type Intent = "hot" | "warm" | "cold" | "scoring";
export type Source = "Meta Ads" | "Website" | "Google LSA" | "Referral";

export interface LeadEvent {
  id: string;
  leadId: string;
  at: string; // ISO
  type: "inbound" | "sms_out" | "sms_in" | "call" | "status" | "system";
  body: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: Source;
  service: string;
  message: string;
  score: number | null;
  intent: Intent;
  scoreReason: string;
  status: LeadStatus;
  valueEstimate: number;
  responseSeconds: number | null;
  createdAt: string; // ISO
  events: LeadEvent[];
}

export interface FeedItem {
  id: string;
  at: string;
  source: Source;
  service: string;
  name: string;
  score: number | null;
  intent: Intent;
}

export interface LeadActions {
  move: (leadId: string, status: LeadStatus) => void;
  sendFollowUp: (leadId: string) => void;
  callNow: (leadId: string) => void;
  requeue: (leadId: string) => void;
}

export const STATUS_ORDER: LeadStatus[] = ["new", "qualified", "contacted", "booked", "lost"];

export const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  qualified: "Qualified",
  contacted: "Contacted",
  booked: "Booked",
  lost: "Lost",
};
