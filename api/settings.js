import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
      if (error) throw error;
      if (!data) {
        const { data: created, error: cErr } = await supabase
          .from('settings')
          .insert({ id: 1 })
          .select()
          .single();
        if (cErr) throw cErr;
        return res.status(200).json(created);
      }
      return res.status(200).json(data);
    }

    if (req.method === 'PUT') {
      const updates = { ...req.body, updated_at: new Date().toISOString() };
      delete updates.id;
      const { data, error } = await supabase
        .from('settings')
        .update(updates)
        .eq('id', 1)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error /settings:', err);
    res.status(500).json({ error: err.message });
  }
}
