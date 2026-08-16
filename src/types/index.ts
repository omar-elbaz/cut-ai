export type CommunicationStyle = "brief" | "detailed" | "visual";

export interface WorkingHours {
  start: string;
  end: string;
  timezone: string;
  daysOff: string[];
}

export interface TravelPreferences {
  seat: string;
  airlines: string[];
  hotelChain: string;
  homeAirport: string;
}

export interface ExecutivePreferences {
  communicationStyle: CommunicationStyle;
  preferredChannels: string[];
  workingHours: WorkingHours;
  meetingNotes: string;
  travel: TravelPreferences;
  dietary: string[];
  focusAreas: string[];
  doNotDisturb: string;
}

export interface Executive {
  id: string;
  name: string;
  title: string;
  department: string;
  company: string;
  location: string;
  email: string;
  phone: string;
  color: string;
  bio: string;
  hasEA: boolean;
  eaId: string | null;
  startDate: string;
  preferences: ExecutivePreferences;
  enabledAgentIds: string[];
}

export interface ExecutiveAssistant {
  id: string;
  name: string;
  email: string;
  color: string;
  title: string;
  executiveIds: string[];
}

export type AgentCategory =
  | "scheduling"
  | "travel"
  | "communication"
  | "research"
  | "finance"
  | "meetings";

export interface Agent {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: AgentCategory;
  icon: string;
  color: string;
  capabilities: string[];
  avgTimeSavedMinutes: number;
  audience: ("executive" | "ea")[];
  inputPlaceholder: string;
  sampleOutput: string[];
}

export interface AgentRun {
  id: string;
  agentId: string;
  executiveId: string | null;
  input: string;
  output: string[];
  status: "running" | "complete";
  createdAt: string;
  timeSavedMinutes: number;
}
