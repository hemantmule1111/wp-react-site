import { useState } from 'react';
import { useSeo } from '../lib/seo.js';
import { pageSeo, studioJsonLd } from '../data/seo.js';
import { studioSites, TEMPLATE_PRICE } from '../data/studio.js';
import { PriceTag, PriceBanner } from '../components/PriceTag.jsx';
import PageHeader from '../components/PageHeader.jsx';
import ScreenshotFrame from '../components/ScreenshotFrame.jsx';
import Reveal from '../components/Reveal.jsx';
import CtaBand from '../components/CtaBand.jsx';
import Projects from '../components/Projects.jsx';
import { portfolio } from '../data/portfolio.js';
import WebsiteEnquiryModal from '../components/WebsiteEnquiryModal.jsx';

const categories = ['All', ...new Set(studioSites.map((s) => s.category))];

export default function StudioPage() {
  useSeo({ ...pageSeo['/studio'], path: '/studio', jsonLd: studioJsonLd(studioSites, TEMPLATE_PRICE) });
  const [cat, setCat] = useState('All');
  const [enquire, setEnquire] = useState(null); // site whose "Get a website like this" was clicked
  const sites = cat === 'All' ? studioSites : studioSites.filter((s) => s.category === cat);

  return (
    <>
      <PageHeader title={`Ready-Made Website Templates for ${TEMPLATE_PRICE}`} crumb="WPArt Studio" subtitle="Websites we have designed and built. Pick a style you like and we'll build one for your business." />

      {/* Intro + category filter */}
      <section className="pt-10">
        <div className="container-x">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-block rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">Portfolio · {studioSites.length} live websites</p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
                Real websites, <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-400 bg-clip-text text-transparent">built to win clients</span>
              </h2>
              <p className="mt-3 text-slate-600">Every site below is live. Browse the pages, check the features, and tell us which one you'd like for your business.</p>
            </div>
            <div role="group" aria-label="Filter by industry" className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
                  className={`rounded-full border px-4 py-1.5 text-sm transition ${cat === c ? 'border-[#ff8c00] bg-[#ff8c00] text-white' : 'border-line bg-white text-slate-600 hover:bg-orange-50'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container-x pt-8">
        <PriceBanner />
      </div>

      {/* One row per website: slider 40% / features 60% */}
      <section className="py-10">
        <div className="container-x space-y-8">
          {sites.map((s, i) => (
            <Reveal key={s.slug}>
              <article id={s.slug} className="scroll-mt-24 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-7">
                <div className="grid items-start gap-8 lg:grid-cols-[2fr_3fr]">
                  <div className="relative">
                    <PriceTag />
                    <ScreenshotFrame images={s.images} domain={s.domain} alt={s.name} offset={(i % 3) * 600} priority={i === 0} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-fuchsia-50 px-3 py-1 text-fuchsia-700">{s.category}</span>
                      <span className="text-slate-500">📍 {s.location}</span>
                    </div>
                    <h3 className="mt-3 text-2xl font-extrabold">{s.name}</h3>
                    <p className="mt-2 text-slate-600">{s.summary}</p>

                    <h4 className="mt-5 text-sm font-bold uppercase tracking-wide text-slate-500">Website features</h4>
                    <ul className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                      {s.features.map((f) => (
                        <li key={f} className="flex gap-2"><span className="text-green-600" aria-hidden="true">✓</span>{f}</li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-baseline gap-1.5 rounded-xl border-2 border-dashed border-orange-400 bg-gradient-to-r from-amber-50 to-fuchsia-50 px-4 py-1.5">
                        <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-500 bg-clip-text text-2xl font-black text-transparent">{TEMPLATE_PRICE}</span>
                        <span className="text-xs font-bold uppercase text-slate-500">only</span>
                      </span>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:bg-orange-50">
                        View live website ↗
                      </a>
                      <button type="button" onClick={() => setEnquire(s)} className="btn-primary">Buy this template for {TEMPLATE_PRICE}</button>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>


      {/* More delivered websites: same grid as the /projects page */}
      <div className="border-t border-line bg-slate-50/60 pb-6">
        <Projects eyebrow="more projects" title={`${portfolio.length} More Websites We Have Delivered`} />
      </div>

      <CtaBand />

      {enquire && <WebsiteEnquiryModal site={enquire} onClose={() => setEnquire(null)} />}
    </>
  );
}
