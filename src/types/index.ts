export type Severity = 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Threat {
  id: number;
  domain: string;
  risk_score: number;
  severity: Severity;
  target_brand: string | null;
  first_seen: string;
  registration_date: string | null;
  status: string;
  registrar: string | null;
  ip_address: string | null;
  country: string | null;
  ssl_valid: boolean;
  hosting_provider: string | null;
  created_at: string;
}

export interface Alert {
  id: number;
  severity: Severity;
  title: string;
  description: string;
  domain: string | null;
  status: string;
  created_at: string;
}

export interface Brand {
  id: number;
  name: string;
  domain: string;
  industry: string;
  status: string;
  logo_keywords: string | null;
  created_at: string;
  suspicious_count?: number;
  matched_threats?: Threat[];
}

export interface DnsRecord { type: string; value: string; ttl: number; }
export interface MlFeature { name: string; weight: number; description: string; }
export interface MlAnalysis { model_version: string; confidence: number; verdict: string; features: MlFeature[]; }
export interface RiskFactor { factor: string; weight: number; description: string; }
export interface TimelineEvent { timestamp: string; event: string; actor: string; }
export interface EvidenceItem { type: string; description: string; captured_at: string; }

export interface Investigation {
  id: number;
  threat_id: number | null;
  domain: string;
  risk_score: number;
  severity: Severity;
  status: string;
  assigned_to: string;
  dns_records: DnsRecord[];
  whois_data: Record<string, string>;
  ssl_data: Record<string, string | boolean>;
  ml_analysis: MlAnalysis;
  risk_factors: RiskFactor[];
  timeline: TimelineEvent[];
  evidence: EvidenceItem[];
  created_at: string;
}

export interface Report {
  id: number;
  title: string;
  type: string;
  summary: string;
  period_start: string;
  period_end: string;
  total_threats: number;
  critical_count: number;
  status: string;
  created_at: string;
}

export interface AppSettings {
  id: number;
  email_alerts: boolean;
  critical_only: boolean;
  weekly_report: boolean;
  scan_frequency: string;
  slack_webhook: string;
  updated_at: string;
}

export interface DashboardStats {
  total_threats: number;
  critical_threats: number;
  active_investigations: number;
  alerts_today: number;
  mitigated_count: number;
  severity_breakdown: Record<Severity, number>;
  recent_threats: Threat[];
  recent_alerts: Alert[];
}
