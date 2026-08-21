import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    const [{ data: threats, error: tErr }, { data: alerts, error: aErr }, { data: investigations, error: iErr }] = await Promise.all([
      supabase.from('threats').select('*'),
      supabase.from('alerts').select('*'),
      supabase.from('investigations').select('*'),
    ]);
    if (tErr) throw tErr;
    if (aErr) throw aErr;
    if (iErr) throw iErr;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const severity_breakdown = { SAFE: 0, LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
    threats.forEach((t) => { severity_breakdown[t.severity] = (severity_breakdown[t.severity] || 0) + 1; });

    const stats = {
      total_threats: threats.length,
      critical_threats: threats.filter((t) => t.severity === 'CRITICAL' && t.status !== 'resolved' && t.status !== 'false_positive').length,
      active_investigations: investigations.filter((i) => i.status !== 'closed').length,
      alerts_today: alerts.filter((a) => new Date(a.created_at) >= todayStart).length,
      mitigated_count: threats.filter((t) => t.status === 'mitigated' || t.status === 'resolved').length,
      severity_breakdown,
      recent_threats: threats.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 6),
      recent_alerts: alerts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 6),
    };

    return res.status(200).json(stats);
  } catch (err) {
    console.error('API error /stats:', err);
    res.status(500).json({ error: err.message });
  }
}
