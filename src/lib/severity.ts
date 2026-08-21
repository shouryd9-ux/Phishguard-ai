import type { Severity } from '../types';
import { ShieldCheck, ShieldAlert, AlertTriangle, Flame, Siren } from 'lucide-react';

export const SEVERITY_ORDER: Severity[] = ['SAFE', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export const severityConfig: Record<Severity, {
  label: string;
  text: string;
  bg: string;
  border: string;
  icon: typeof ShieldCheck;
}> = {
  SAFE: { label: 'Safe', text: 'text-[#4ADE80]', bg: 'bg-[#4ADE80]/10', border: 'border-[#4ADE80]/30', icon: ShieldCheck },
  LOW: { label: 'Low', text: 'text-accent', bg: 'bg-accent/10', border: 'border-accent/30', icon: ShieldAlert },
  MEDIUM: { label: 'Medium', text: 'text-[#E2B93B]', bg: 'bg-[#E2B93B]/10', border: 'border-[#E2B93B]/30', icon: AlertTriangle },
  HIGH: { label: 'High', text: 'text-[#E2853B]', bg: 'bg-[#E2853B]/10', border: 'border-[#E2853B]/30', icon: Flame },
  CRITICAL: { label: 'Critical', text: 'text-[#E2453B]', bg: 'bg-[#E2453B]/10', border: 'border-[#E2453B]/30', icon: Siren },
};

export function severityFromScore(score: number): Severity {
  if (score >= 90) return 'CRITICAL';
  if (score >= 70) return 'HIGH';
  if (score >= 40) return 'MEDIUM';
  if (score >= 15) return 'LOW';
  return 'SAFE';
}
