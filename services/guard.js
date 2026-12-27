// Fictional DEMO- children stay open for the demo. Real children need a login with access.
const hits = new Map();
setInterval(() => hits.clear(), 60000).unref();

async function guard(req, res, next) {
  const count = (hits.get(req.ip) || 0) + 1;
  hits.set(req.ip, count);
  if (count > 30) return res.status(429).json({ success: false, error: 'Too many requests. Try again in a minute.' });

  const childId = String(req.body?.childId || '');
  if (/^DEMO-[A-Z0-9]+$/.test(childId)) return next();

  const deny = () => res.status(401).json({ success: false, error: 'Log in to use this for your child.' });
  const token = req.get('authorization');
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  if (!token || !url || !/^[0-9a-f-]{36}$/i.test(childId)) return deny();
  try {
    // Asked with the user's own token, so the database rules decide
    const r = await fetch(`${url}/rest/v1/children?id=eq.${childId}&select=id`, { headers: { apikey: key, authorization: token } });
    return r.ok && (await r.json()).length ? next() : deny();
  } catch {
    return deny();
  }
}

// Stop backend and project files being downloadable
const privatePaths = /^\/+(services|scripts|supabase|node_modules)(\/|$)|^\/+(server\.js|test_[^/]*|package(-lock)?\.json|world\.json|[^/]*\.md)$/i;
function hideFiles(req, res, next) {
  let p = req.path;
  try { p = decodeURIComponent(p); } catch { return res.sendStatus(400); }
  return privatePaths.test(p.replace(/\\/g, '/').replace(/\/{2,}/g, '/')) ? res.sendStatus(404) : next();
}

module.exports = { guard, hideFiles };
