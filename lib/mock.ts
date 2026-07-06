import { Lead, LeadEvent, Source, Intent, LeadStatus } from "./types";

let counter = 0;
export function uid(prefix = "id") {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}_${counter}`;
}

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

function ev(leadId: string, minsAgo: number, type: LeadEvent["type"], body: string): LeadEvent {
  return { id: uid("ev"), leadId, at: minutesAgo(minsAgo), type, body };
}

interface SeedSpec {
  name: string;
  phone: string;
  email: string;
  source: Source;
  service: string;
  message: string;
  score: number;
  intent: Intent;
  scoreReason: string;
  status: LeadStatus;
  valueEstimate: number;
  responseSeconds: number;
  ageMin: number;
}

const SEED: SeedSpec[] = [
  { name: "Dana Whitfield", phone: "+1 (403) 555-0132", email: "dana.w@gmail.com", source: "Meta Ads", service: "Furnace repair", message: "Furnace stopped blowing heat last night, house is at 15°C. Need someone today if possible.", score: 92, intent: "hot", scoreReason: "Urgent breakdown, same-day language, high-value repair category, mobile number verified.", status: "new", valueEstimate: 480, responseSeconds: 41, ageMin: 9 },
  { name: "Marcus Oyelaran", phone: "+1 (403) 555-0177", email: "m.oyelaran@outlook.com", source: "Website", service: "AC installation", message: "Looking to get central AC installed before summer. 2-storey, ~2100 sqft. What are my options?", score: 78, intent: "hot", scoreReason: "High-ticket install, clear buying intent, specific property details provided.", status: "new", valueEstimate: 5200, responseSeconds: 55, ageMin: 26 },
  { name: "Priya Raman", phone: "+1 (587) 555-0119", email: "priya.raman@yahoo.com", source: "Google LSA", service: "Water heater", message: "Water heater is leaking from the bottom. How soon can someone come look at it?", score: 88, intent: "hot", scoreReason: "Active leak = urgency, replacement likely, LSA leads historically convert at 31%.", status: "qualified", valueEstimate: 1900, responseSeconds: 38, ageMin: 47 },
  { name: "Tom Beaudry", phone: "+1 (403) 555-0154", email: "tbeaudry@shaw.ca", source: "Meta Ads", service: "Duct cleaning", message: "Saw your ad for the spring duct cleaning special. Is that still on?", score: 61, intent: "warm", scoreReason: "Promo-driven inquiry, lower ticket, but direct question signals readiness.", status: "qualified", valueEstimate: 320, responseSeconds: 62, ageMin: 71 },
  { name: "Aisha Mahmood", phone: "+1 (587) 555-0186", email: "aisha.m@gmail.com", source: "Website", service: "Furnace replacement", message: "Furnace is 19 years old and the repair guy said it is on its way out. Want quotes on replacement.", score: 85, intent: "hot", scoreReason: "End-of-life unit, actively collecting quotes, high-ticket replacement.", status: "contacted", valueEstimate: 6800, responseSeconds: 44, ageMin: 128 },
  { name: "Greg Halloran", phone: "+1 (403) 555-0141", email: "ghalloran@telus.net", source: "Referral", service: "Drain cleaning", message: "Kitchen sink backing up again. Sarah K. gave me your number, said you fixed hers fast.", score: 74, intent: "warm", scoreReason: "Referral source (highest close rate), recurring problem, named referrer.", status: "contacted", valueEstimate: 260, responseSeconds: 49, ageMin: 190 },
  { name: "Lena Kowalczyk", phone: "+1 (587) 555-0128", email: "lena.k@gmail.com", source: "Google LSA", service: "AC repair", message: "AC unit making a loud grinding noise when it kicks on.", score: 70, intent: "warm", scoreReason: "Mechanical fault described, repair intent clear, no urgency language.", status: "contacted", valueEstimate: 390, responseSeconds: 58, ageMin: 240 },
  { name: "Robert Ngata", phone: "+1 (403) 555-0163", email: "r.ngata@outlook.com", source: "Website", service: "Furnace repair", message: "Pilot light keeps going out. Booked for Thursday 2pm.", score: 81, intent: "hot", scoreReason: "Specific fault, accepted first offered slot, confirmed via SMS.", status: "booked", valueEstimate: 420, responseSeconds: 36, ageMin: 300 },
  { name: "Chantal Dubois", phone: "+1 (587) 555-0197", email: "chantal.d@gmail.com", source: "Meta Ads", service: "AC installation", message: "Want AC quote for a bungalow. Confirmed site visit for Friday morning.", score: 83, intent: "hot", scoreReason: "Install intent, flexible schedule, responded to SMS within 2 minutes.", status: "booked", valueEstimate: 4600, responseSeconds: 47, ageMin: 355 },
  { name: "Kevin Strand", phone: "+1 (403) 555-0109", email: "kstrand@shaw.ca", source: "Meta Ads", service: "Duct cleaning", message: "Just wondering about prices.", score: 34, intent: "cold", scoreReason: "Price-only inquiry, no property details, no urgency, low ticket.", status: "lost", valueEstimate: 280, responseSeconds: 66, ageMin: 410 },
  { name: "Yuki Tanaka", phone: "+1 (587) 555-0172", email: "yuki.t@gmail.com", source: "Website", service: "Water heater", message: "Interested in tankless water heater upgrade sometime this year.", score: 52, intent: "warm", scoreReason: "Long horizon (this year), upgrade not breakdown — nurture sequence fit.", status: "qualified", valueEstimate: 3400, responseSeconds: 51, ageMin: 460 },
  { name: "Omar Farouk", phone: "+1 (403) 555-0148", email: "omar.f@outlook.com", source: "Google LSA", service: "Furnace repair", message: "Weird burning smell when the furnace runs. Should I be worried?", score: 79, intent: "hot", scoreReason: "Safety concern language, likely same-week booking, repair category.", status: "new", valueEstimate: 350, responseSeconds: 43, ageMin: 14 },
];

function seedEvents(lead: Lead, spec: SeedSpec): LeadEvent[] {
  const t = spec.ageMin;
  const events: LeadEvent[] = [
    ev(lead.id, t, "inbound", `Lead captured from ${spec.source} — "${spec.message}"`),
    ev(lead.id, t - 0.05, "system", `AI qualification complete in ${spec.responseSeconds - 20}s — score ${spec.score} (${spec.intent.toUpperCase()}). ${spec.scoreReason}`),
    ev(lead.id, t - 0.1, "sms_out", `Auto follow-up SMS sent ${spec.responseSeconds}s after intake: "Hi ${spec.name.split(" ")[0]}, thanks for reaching out to Summit about your ${spec.service.toLowerCase()}. I can get a technician scheduled — does today or tomorrow work better?"`),
  ];
  if (spec.status === "contacted" || spec.status === "booked") {
    events.push(ev(lead.id, t - 6, "sms_in", `Reply received: "Tomorrow works, ideally afternoon."`));
    events.push(ev(lead.id, t - 7, "status", "Status moved to Contacted by automation (reply detected)."));
  }
  if (spec.status === "booked") {
    events.push(ev(lead.id, t - 12, "call", "AI voice agent confirmed appointment slot and synced to Google Calendar."));
    events.push(ev(lead.id, t - 13, "status", "Status moved to Booked — confirmation SMS delivered."));
  }
  if (spec.status === "lost") {
    events.push(ev(lead.id, t - 30, "sms_out", "Nurture message 2 of 3 sent — no response."));
    events.push(ev(lead.id, t - 60, "status", "Marked Lost after nurture sequence completed without reply."));
  }
  return events.reverse();
}

export function buildSeedLeads(): Lead[] {
  return SEED.map((spec) => {
    const lead: Lead = {
      id: uid("lead"),
      name: spec.name,
      phone: spec.phone,
      email: spec.email,
      source: spec.source,
      service: spec.service,
      message: spec.message,
      score: spec.score,
      intent: spec.intent,
      scoreReason: spec.scoreReason,
      status: spec.status,
      valueEstimate: spec.valueEstimate,
      responseSeconds: spec.responseSeconds,
      createdAt: minutesAgo(spec.ageMin),
      events: [],
    };
    lead.events = seedEvents(lead, spec);
    return lead;
  });
}

// ── Incoming lead simulator (mimics the n8n intake → scoring pipeline) ──

interface IncomingTemplate {
  name: string;
  phone: string;
  email: string;
  source: Source;
  service: string;
  message: string;
  score: number;
  intent: Intent;
  scoreReason: string;
  valueEstimate: number;
}

const INCOMING_POOL: IncomingTemplate[] = [
  { name: "Sofia Marchetti", phone: "+1 (587) 555-0203", email: "sofia.m@gmail.com", source: "Meta Ads", service: "Furnace repair", message: "No heat since this morning and we have a newborn. Please call ASAP.", score: 96, intent: "hot", scoreReason: "Emergency language, vulnerable household, immediate booking probability very high.", valueEstimate: 510 },
  { name: "Daniel Okafor", phone: "+1 (403) 555-0218", email: "d.okafor@outlook.com", source: "Google LSA", service: "AC installation", message: "Need a quote for ductless mini-split, 3 rooms. Ready to book this month.", score: 84, intent: "hot", scoreReason: "High-ticket install, defined scope, explicit timeline commitment.", valueEstimate: 4900 },
  { name: "Hannah Vogel", phone: "+1 (587) 555-0224", email: "hannah.v@gmail.com", source: "Website", service: "Duct cleaning", message: "Do you service the Tuscany area? Curious about pricing for a townhouse.", score: 48, intent: "warm", scoreReason: "Service-area question first, price second — moderate intent, nurture fit.", valueEstimate: 300 },
  { name: "Ibrahim Al-Rashid", phone: "+1 (403) 555-0231", email: "ibrahim.ar@gmail.com", source: "Referral", service: "Water heater", message: "My neighbour Robert N. recommended you. Water heater making popping sounds.", score: 82, intent: "hot", scoreReason: "Referral channel, sediment symptoms suggest service or replacement, named referrer.", valueEstimate: 1700 },
  { name: "Emily Chen", phone: "+1 (587) 555-0246", email: "emily.chen@yahoo.com", source: "Meta Ads", service: "AC repair", message: "AC blowing warm air. How much is a diagnostic visit?", score: 68, intent: "warm", scoreReason: "Clear fault, price-sensitive framing, likely converts with fast follow-up.", valueEstimate: 380 },
  { name: "Jakub Nowak", phone: "+1 (403) 555-0252", email: "j.nowak@telus.net", source: "Website", service: "Furnace replacement", message: "Got quoted $9k elsewhere for a furnace swap. Can you beat that?", score: 76, intent: "hot", scoreReason: "Active comparison shopping, budget anchor revealed, decision imminent.", valueEstimate: 7200 },
];

let poolIndex = 0;
export function nextIncoming(): IncomingTemplate {
  const t = INCOMING_POOL[poolIndex % INCOMING_POOL.length];
  poolIndex += 1;
  return t;
}

export const SCORING_DELAY_MS = 2600;
export const ARRIVAL_INTERVAL_MS = 22_000;
export const FIRST_ARRIVAL_MS = 6_000;

// Deterministic daily intake series for the analytics view (last 14 days)
export const DAILY_INTAKE = [6, 9, 7, 11, 8, 12, 10, 14, 9, 13, 15, 11, 16, 12];
