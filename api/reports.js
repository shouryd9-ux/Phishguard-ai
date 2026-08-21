import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { title, type } = req.body;
      if (!title || !type) return res.status(400).json({ error: 'title and type are required' });

      const days = type === 'weekly' ? 7 : type === 'monthly' ? 30 : type === 'incident' ? 1 : 14;
      const periodStart = new Date(Date.now() - days * 86400000);
      const periodEnd = new Date();

      const { data: threats, error: tErr } = await supabase
        .from('threats')
        .select('severity, created_at')
        .gte('created_at', periodStart.toISOString());
      if (tErr) throw tErr;

      const total_threats = threats.length;
      const critical_count = threats.filter((t) => t.severity === 'CRITICAL').length;
      const highCount = threats.filter((t) => t.severity === 'HIGH').length;

      const summary = `Between ${periodStart.toLocaleDateString()} and ${periodEnd.toLocaleDateString()}, PhishGuard AI detected ${total_threats} new domain${total_threats === 1 ? '' : 's'} under monitoring, including ${critical_count} classified CRITICAL and ${highCount} classified HIGH risk. Continued monitoring and mitigation actions are recommended for all open investigations.`;

      const { data, error } = await supabase
        .from('reports')
        .insert({
          title,
          type,
          summary,
          period_start: periodStart.toISOString(),
          period_end: periodEnd.toISOString(),
          total_threats,
          critical_count,
          status: 'generated',
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: 'id is required' });
      const { error } = await supabase.from('reports').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error /reports:', err);
    res.status(500).json({ error: err.message });
  }
}
