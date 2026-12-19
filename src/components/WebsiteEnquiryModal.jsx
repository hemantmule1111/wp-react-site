import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { sendWebsiteEnquiry } from '../lib/wp.js';
import { whatsappLink } from '../data/content.js';
import { TEMPLATE_PRICE } from '../data/studio.js';
import { WhatsAppIcon } from './WhatsAppButton.jsx';

// Short form on purpose: every extra field loses buyers. Name and WhatsApp number are enough to start the
// conversation; the project details are collected on WhatsApp or a call.
const templateBudget = `${TEMPLATE_PRICE} template`;

const field = 'w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-200';
const ok = 'border-line';
const bad = 'border-red-400';
const blank = { name: '', phone: '', email: '', message: '', website: '' }; // website = honeypot

function Label({ text, required, hint, children, error }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">
        {text}{required && <span className="text-red-500"> *</span>}{hint && <span className="font-normal text-slate-400"> {hint}</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

const validate = (f) => {
  const e = {};
  if (!f.name.trim()) e.name = 'Please enter your name';
  if (f.phone.replace(/\D/g, '').length < 7) e.phone = 'Please enter your WhatsApp number';
  if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Please check your email address';
  return e;
};

// site: the template the visitor clicked ({ name, category }). Rendered only while open.
export default function WebsiteEnquiryModal({ site, onClose }) {
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');
  const openedAt = useRef(Date.now());
  const firstField = useRef(null);
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => (x[k] ? { ...x, [k]: undefined } : x));
  };
  const chatNow = whatsappLink(
    site ? `Hi WPArt, I'd like the ${site.name} website template for ${TEMPLATE_PRICE}.` : `Hi WPArt, I'm interested in a ${TEMPLATE_PRICE} website template.`
  );

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstField.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      setError('');
      return;
    }
    setError('');
    setStatus('sending');
    try {
      await sendWebsiteEnquiry({
        ...form,
        reference: site?.name || '',
        budget: templateBudget,
        contactPref: 'WhatsApp',
        consent: true, // agreed by sending (see the note under the button)
        elapsed: Date.now() - openedAt.current,
      });
      setStatus('sent');
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-3 sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="site-enquiry-title" className="relative max-h-[94vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-3 z-10 text-2xl text-slate-500 hover:text-slate-900">✕</button>

        {status === 'sent' ? (
          <div className="px-6 py-12 text-center">
            <div className="text-5xl">✅</div>
            <h2 id="site-enquiry-title" className="mt-3 text-2xl font-bold">Thank you, {form.name.trim().split(' ')[0]}!</h2>
            <p className="mx-auto mt-2 max-w-sm text-slate-600">
              We've received your request{site ? ` for the ${site.name} template` : ''}. We'll message you on WhatsApp within one working day to get started.
            </p>
            <button type="button" onClick={onClose} className="btn-primary mt-6">Close</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="p-5 sm:p-7">
            <h2 id="site-enquiry-title" className="pr-8 text-xl font-extrabold sm:text-2xl">Buy this template for {TEMPLATE_PRICE}</h2>
            {site && (
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                Template: {site.name}
              </p>
            )}
            <p className="mt-3 text-sm text-slate-600">Leave your name and WhatsApp number. We'll message you to collect your details and get started.</p>

            <div className="mt-5 space-y-3">
              <Label text="Your name" required error={errors.name}>
                <input ref={firstField} className={`${field} ${errors.name ? bad : ok}`} value={form.name} onChange={set('name')} autoComplete="name" />
              </Label>
              <Label text="WhatsApp number" required error={errors.phone}>
                <input type="tel" className={`${field} ${errors.phone ? bad : ok}`} value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="+91 98765 43210" />
              </Label>
              <Label text="Email" hint="(optional)" error={errors.email}>
                <input type="email" className={`${field} ${errors.email ? bad : ok}`} value={form.email} onChange={set('email')} autoComplete="email" />
              </Label>
              <Label text="Anything we should know?" hint="(optional)">
                <textarea className={`${field} ${ok}`} rows={2} value={form.message} onChange={set('message')} maxLength={3000}
                  placeholder="Your business, colours you like, when you need it…" />
              </Label>
            </div>

            {/* Honeypot: hidden from people, bots fill it in */}
            <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

            {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={status === 'sending'} className="btn-primary mt-5 w-full justify-center disabled:opacity-60">
              {status === 'sending' ? 'Sending…' : 'Send request'}
            </button>
            <p className="mt-2 text-center text-xs text-slate-500">
              By sending, you agree that WPArt may contact you about this request. See our{' '}
              <Link to="/privacy-policy" onClick={onClose} className="underline hover:text-slate-700">privacy policy</Link>.
            </p>

            <div className="mt-5 flex items-center gap-3 text-xs text-slate-400">
              <span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" />
            </div>
            <a href={chatNow} target="_blank" rel="noopener noreferrer"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#25d366] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1ebe5a]">
              <WhatsAppIcon className="h-5 w-5" /> Chat with us on WhatsApp now
            </a>
          </form>
        )}
      </div>
    </div>
  );
}
