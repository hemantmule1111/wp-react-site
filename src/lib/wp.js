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

// Enquiry forms: each posts to a PHP script in public/ (deployed next to index.html), which emails the enquiry.
// The scripts turn away forms sent faster than a person could fill them in (a bot check: payload.elapsed = ms since
// the form opened). A quick visitor using autofill can beat that time, so wait until it has passed before sending:
// they just see "Sending…" a moment longer instead of an error. Keep minMs equal to the script's limit.
async function postForm(script, payload, minMs, failMessage) {
  const wait = minMs - payload.elapsed;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait + 250));
  const res = await fetch(`${import.meta.env.BASE_URL}${script}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, elapsed: Math.max(payload.elapsed, minMs + 250) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.message || `${failMessage} (server replied ${res.status}). Please try again.`);
}

// Contact form on /contact and the homepage: public/send-enquiry.php
export const sendContact = (payload) => postForm('send-enquiry.php', payload, 4000, 'Could not send your message');

// WPArt Studio "Get a website like this" popup: public/website-enquiry.php
export const sendWebsiteEnquiry = (payload) => postForm('website-enquiry.php', payload, 2000, 'Could not send your enquiry');

// WorkPilot plan popup: public/plan-enquiry.php
export const sendPlanEnquiry = (payload) => postForm('plan-enquiry.php', payload, 3000, 'Could not send your request');
