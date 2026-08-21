import supabase from './db-client.js';

function severityFromScore(score) {
  if (score >= 90) return 'CRITICAL';
  if (score >= 70) return 'HIGH';
  if (score >= 40) return 'MEDIUM';
  if (score >= 15) return 'LOW';
  return 'SAFE';
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('threats')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const {
        domain, target_brand, risk_score, registrar, ip_address,
        country, ssl_valid, hosting_provider, registration_date, status,
      } = req.body;

      if (!domain || typeof domain !== 'string' || !domain.trim()) {
        return res.status(400).json({ error: 'Domain is required' });
      }

      const score = Number.isFinite(risk_score) ? risk_score : Math.floor(Math.random() * 100);
      const severity = severityFromScore(score);

      const { data, error } = await supabase
        .from('threats')
        .insert({
          domain: domain.trim().toLowerCase(),
          target_brand: target_brand || null,
          risk_score: score,
          severity,
          registrar: registrar || 'Unknown Registrar Inc.',
          ip_address: ip_address || `${Math.floor(Math.random()*223)+1}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`,
          country: country || 'Unknown',
          ssl_valid: typeof ssl_valid === 'boolean' ? ssl_valid : Math.random() > 0.5,
          hosting_provider: hosting_provider || 'Unknown Hosting',
          registration_date: registration_date || new Date(Date.now() - Math.floor(Math.random() * 400) * 86400000).toISOString(),
          status: status || 'active',
        })
        .select()
        .single();
      if (error) throw error;

      if (severity === 'CRITICAL' || severity === 'HIGH') {
        await supabase.from('alerts').insert({
          severity,
          title: `New ${severity} risk domain detected`,
          description: `${data.domain} was flagged with a risk score of ${score}/100${target_brand ? ` targeting ${target_brand}` : ''}.`,
          domain: data.domain,
          status: 'new',
        });
      }

      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, ...updates } = req.body;
      if (!id) return res.status(400).json({ error: 'id is required' });
      if (updates.risk_score !== undefined) {
        updates.severity = severityFromScore(updates.risk_score);
      }
      const { data, error } = await supabase
        .from('threats')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: 'id is required' });
      const { error } = await supabase.from('threats').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error /threats:', err);
    res.status(500).json({ error: err.message });
  }
}
