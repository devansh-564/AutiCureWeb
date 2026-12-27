// Saves the parent's child details form to their own account
(async () => {
  const id = new URLSearchParams(location.search).get('childId');
  const form = document.getElementById('parentChildForm');
  if (location.pathname.replace(/\/+$/, '') !== '/child-details') return;
  const config = await (await fetch('/api/public-config')).json();
  const db = supabase.createClient(config.url, config.key);
  const { data: { session } } = await db.auth.getSession();
  if (!session || !id) return location.replace('/parent.html');

  window.auticureSave = async ({ childId, consent, ...data }) => {
    if (!consent) return 'Please tick the consent box.';
    const { error } = await db.from('child_details').upsert({ child_id: id, data, updated_at: new Date().toISOString() });
    return error ? error.message : 'Saved to your account. Go back to your notes to print the report.';
  };

  const saved = await db.from('child_details').select('data').eq('child_id', id).maybeSingle();
  if (!saved.data) return;
  const { milestones = {}, ...fields } = saved.data.data;
  for (const [key, value] of Object.entries(milestones)) fields['milestones.' + key] = value;
  for (const [name, value] of Object.entries(fields)) {
    const input = form.elements.namedItem(name);
    if (input) input.value = value;
  }
})();
