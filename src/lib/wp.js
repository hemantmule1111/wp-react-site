// Server calls: visitor counter and enquiry forms (PHP scripts in public/, deployed next to index.html).
// Blog posts no longer come from WordPress: they are Markdown files, see src/lib/blog.js.

// Visitor counter (public/visitors.php, deployed next to index.html).
// Counts a visit once per browser session; otherwise only reads the total.
export async function getVisitorCount() {
  const url = `${import.meta.env.BASE_URL}visitors.php`;
  let counted = false;
  try { counted = sessionStorage.getItem('wpart_visit_counted') === '1'; } catch { /* storage blocked */ }
  const res = await fetch(url, { method: counted ? 'GET' : 'POST' });
  if (!res.ok) throw new Error(`Visitor counter failed (${res.status})`);
  try { sessionStorage.setItem('wpart_visit_counted', '1'); } catch { /* storage blocked */ }
  return (await res.json()).count;
}

// Contact form: posts to public/send-enquiry.php (deployed next to index.html), which emails the enquiry.
export async function sendContact(payload) {
  const res = await fetch(`${import.meta.env.BASE_URL}send-enquiry.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.message || `Could not send your message (server replied ${res.status}). Please try again.`);
}

// WPArt Studio "Get a website like this" popup: posts to public/website-enquiry.php, which emails the enquiry.
export async function sendWebsiteEnquiry(payload) {
  const res = await fetch(`${import.meta.env.BASE_URL}website-enquiry.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.message || `Could not send your enquiry (server replied ${res.status}). Please try again.`);
}

// WorkPilot plan popup: posts to public/plan-enquiry.php, which emails the request.
export async function sendPlanEnquiry(payload) {
  const res = await fetch(`${import.meta.env.BASE_URL}plan-enquiry.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.message || `Could not send your request (server replied ${res.status}). Please try again.`);
}
