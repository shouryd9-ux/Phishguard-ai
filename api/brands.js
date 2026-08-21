import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data: brands, error } = await supabase
        .from('brands')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;

      const { data: threats, error: tErr } = await supabase
        .from('threats')
        .select('*');
      if (tErr) throw tErr;

      const enriched = brands.map((b) => {
        const matches = (threats || []).filter(
          (t) => (t.target_brand || '').toLowerCase() === b.name.toLowerCase()
        );
        return {
          ...b,
          suspicious_count: matches.length,
          matched_threats: matches
            .sort((a, c) => c.risk_score - a.risk_score)
            .slice(0, 5),
        };
      });

      return res.status(200).json(enriched);
    }

    if (req.method === 'POST') {
      const { name, domain, industry, logo_keywords, status } = req.body;
      if (!name || !domain) return res.status(400).json({ error: 'name and domain are required' });
      const { data, error } = await supabase
        .from('brands')
        .insert({
          name,
          domain: domain.toLowerCase(),
          industry: industry || 'General',
          logo_keywords: logo_keywords || '',
          status: status || 'active',
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, ...updates } = req.body;
      if (!id) return res.status(400).json({ error: 'id is required' });
      const { data, error } = await supabase
        .from('brands')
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
      const { error } = await supabase.from('brands').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error /brands:', err);
    res.status(500).json({ error: err.message });
  }
}
