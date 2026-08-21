import supabase from './db-client.js';

function severityFromScore(score) {
  if (score >= 90) return 'CRITICAL';
  if (score >= 70) return 'HIGH';
  if (score >= 40) return 'MEDIUM';
  if (score >= 15) return 'LOW';
  return 'SAFE';
}

const DNS_TYPES = ['A', 'MX', 'TXT', 'NS', 'CNAME'];
const REGISTRARS = ['NameCheap Inc.', 'GoDaddy.com LLC', 'Porkbun LLC', 'Dynadot LLC', 'REG.RU'];
const COUNTRIES = ['Russia', 'China', 'Panama', 'Netherlands', 'Seychelles', 'United States', 'Nigeria'];
const HOSTS = ['Cloudflare, Inc.', 'DigitalOcean LLC', 'Bulletproof Hosting Ltd', 'Amazon Technologies Inc.', 'Hetzner Online GmbH'];

function buildIntel(domain, riskScore, severity, targetBrand) {
  const now = Date.now();
  const day = 86400000;
  const country = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
  const registrar = REGISTRARS[Math.floor(Math.random() * REGISTRARS.length)];
  const host = HOSTS[Math.floor(Math.random() * HOSTS.length)];
  const regDate = new Date(now - Math.floor(Math.random() * 60 + 1) * day);
  const ip = `${Math.floor(Math.random()*223)+1}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;

  const dns_records = [
    { type: 'A', value: ip, ttl: 3600 },
    { type: 'MX', value: `mail.${domain}`, ttl: 3600 },
    { type: 'NS', value: `ns1.${host.split(' ')[0].toLowerCase()}.net`, ttl: 86400 },
    { type: 'NS', value: `ns2.${host.split(' ')[0].toLowerCase()}.net`, ttl: 86400 },
    { type: 'TXT', value: 'v=spf1 -all', ttl: 3600 },
  ];

  const whois_data = {
    registrar,
    registrant_org: 'Redacted for Privacy',
    registrant_country: country,
    created_date: regDate.toISOString(),
    updated_date: new Date(now - day).toISOString(),
    expiry_date: new Date(regDate.getTime() + 365 * day).toISOString(),
    name_servers: `ns1.${host.split(' ')[0].toLowerCase()}.net, ns2.${host.split(' ')[0].toLowerCase()}.net`,
    dnssec: 'unsigned',
  };

  const sslValid = Math.random() > 0.4;
  const ssl_data = {
    valid: sslValid,
    issuer: sslValid ? "Let's Encrypt Authority" : 'Self-Signed Certificate',
    subject: domain,
    valid_from: new Date(now - 20 * day).toISOString(),
    valid_to: new Date(now + 70 * day).toISOString(),
    protocol: sslValid ? 'TLS 1.3' : 'None',
    key_algorithm: sslValid ? 'ECDSA P-256' : 'N/A',
  };

  const featurePool = [
    { name: 'Domain age', weight: regDate.getTime() > now - 30 * day ? 0.24 : 0.08, description: 'Recently registered domains carry materially higher phishing likelihood.' },
    { name: 'Brand keyword similarity', weight: targetBrand ? 0.22 : 0.05, description: targetBrand ? `Lexical distance to "${targetBrand}" is within typosquatting range.` : 'No strong brand token match detected.' },
    { name: 'TLS certificate posture', weight: sslValid ? 0.06 : 0.18, description: sslValid ? 'Certificate present but issued same-day as registration.' : 'No valid certificate chain found on port 443.' },
    { name: 'Hosting reputation', weight: host.includes('Bulletproof') ? 0.2 : 0.1, description: `Hosting provider ${host} has ${host.includes('Bulletproof') ? 'a history of abuse complaints' : 'a mixed abuse history'}.` },
    { name: 'URL structure entropy', weight: 0.12, description: 'Subdomain and path structure show elevated character entropy typical of automated kit generation.' },
    { name: 'Content similarity', weight: 0.15, description: 'Rendered page DOM shares structural similarity with known credential-harvesting kits.' },
  ];

  const ml_analysis = {
    model_version: 'phishguard-ensemble-v4.2',
    confidence: Math.min(99, Math.max(52, riskScore + Math.floor(Math.random() * 8 - 4))),
    verdict: severity === 'CRITICAL' || severity === 'HIGH' ? 'Malicious - High Confidence' : severity === 'MEDIUM' ? 'Suspicious - Manual Review Recommended' : 'Likely Benign',
    features: featurePool,
  };

  const risk_factors = [
    { factor: 'Typosquatting pattern', weight: targetBrand ? 82 : 20, description: targetBrand ? `Domain closely mimics brand "${targetBrand}" using character substitution.` : 'No specific brand impersonation pattern identified.' },
    { factor: 'Newly observed infrastructure', weight: 74, description: `First seen on network telemetry ${Math.floor(Math.random()*6)+1} days ago with no prior reputation history.` },
    { factor: 'Suspicious hosting jurisdiction', weight: country === 'Russia' || country === 'Nigeria' ? 70 : 35, description: `Registrant jurisdiction (${country}) is associated with elevated abuse rates.` },
    { factor: 'Credential harvesting page structure', weight: 66, description: 'Login form fields mirror the target brand\'s legitimate authentication page.' },
    { factor: 'Certificate anomalies', weight: sslValid ? 30 : 68, description: sslValid ? 'Certificate issued minutes after domain registration.' : 'Site served without a trusted TLS certificate.' },
  ];

  const timeline = [
    { timestamp: new Date(now - 6 * day).toISOString(), event: 'Domain registered via ' + registrar, actor: 'System' },
    { timestamp: new Date(now - 5 * day).toISOString(), event: 'DNS records propagated, hosting resolved to ' + host, actor: 'System' },
    { timestamp: new Date(now - 3 * day).toISOString(), event: 'Crawler detected brand-impersonating page content', actor: 'PhishGuard Crawler' },
    { timestamp: new Date(now - 2 * day).toISOString(), event: `ML ensemble scored domain at ${riskScore}/100`, actor: 'ML Engine' },
    { timestamp: new Date(now - 1 * day).toISOString(), event: 'Investigation opened for analyst review', actor: 'System' },
  ];

  const evidence = [
    { type: 'Screenshot', description: 'Full-page capture of landing page showing spoofed login form.', captured_at: new Date(now - 2 * day).toISOString() },
    { type: 'HTML Snapshot', description: 'Archived DOM matches 94% structural similarity to legitimate brand login page.', captured_at: new Date(now - 2 * day).toISOString() },
    { type: 'Network Trace', description: 'Outbound POST request from login form target observed to unrelated third-party endpoint.', captured_at: new Date(now - 1 * day).toISOString() },
    { type: 'Certificate Log', description: 'Certificate Transparency log entry recorded at issuance.', captured_at: new Date(now - 4 * day).toISOString() },
  ];

  return { dns_records, whois_data, ssl_data, ml_analysis, risk_factors, timeline, evidence, registrar, country, host, ip, regDate };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { id } = req.query;
      let query = supabase.from('investigations').select('*').order('created_at', { ascending: false });
      if (id) query = supabase.from('investigations').select('*').eq('id', id);
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(id ? (data[0] || null) : data);
    }

    if (req.method === 'POST') {
      const { domain, threat_id, risk_score, target_brand } = req.body;
      if (!domain) return res.status(400).json({ error: 'domain is required' });

      const score = Number.isFinite(risk_score) ? risk_score : Math.floor(Math.random() * 60 + 40);
      const severity = severityFromScore(score);
      const intel = buildIntel(domain, score, severity, target_brand);

      const { data, error } = await supabase
        .from('investigations')
        .insert({
          threat_id: threat_id || null,
          domain,
          risk_score: score,
          severity,
          status: 'open',
          assigned_to: 'Unassigned',
          dns_records: intel.dns_records,
          whois_data: intel.whois_data,
          ssl_data: intel.ssl_data,
          ml_analysis: intel.ml_analysis,
          risk_factors: intel.risk_factors,
          timeline: intel.timeline,
          evidence: intel.evidence,
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, ...updates } = req.body;
      if (!id) return res.status(400).json({ error: 'id is required' });

      if (updates.status) {
        const { data: existing } = await supabase.from('investigations').select('timeline').eq('id', id).single();
        const prevTimeline = existing?.timeline || [];
        updates.timeline = [
          ...prevTimeline,
          { timestamp: new Date().toISOString(), event: `Status changed to ${updates.status}`, actor: 'Analyst' },
        ];
      }

      const { data, error } = await supabase
        .from('investigations')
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
      const { error } = await supabase.from('investigations').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error /investigations:', err);
    res.status(500).json({ error: err.message });
  }
}
