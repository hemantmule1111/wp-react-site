import { TEMPLATE_PRICE } from '../data/studio.js';

// Swinging price tag that hangs over the corner of a template screenshot
export function PriceTag() {
  return (
    <div className="pointer-events-none absolute -right-3 -top-4 z-10 origin-top animate-swing motion-reduce:animate-none">
      <div className="relative rounded-2xl bg-gradient-to-br from-amber-300 via-orange-500 to-fuchsia-600 p-[3px] shadow-xl shadow-orange-500/40">
        <div className="relative overflow-hidden rounded-[13px] bg-slate-900 px-4 pb-2 pt-4 text-center text-white">
          <span aria-hidden="true" className="absolute left-1/2 top-1.5 h-2 w-2 -translate-x-1/2 rounded-full bg-white/90" />
          <span aria-hidden="true" className="absolute inset-0 animate-shine bg-[linear-gradient(105deg,transparent_30%,rgba(255,255,255,0.3)_50%,transparent_70%)] motion-reduce:hidden" />
          <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">Only</span>
          <span className="block text-3xl font-black leading-none">{TEMPLATE_PRICE}</span>
        </div>
      </div>
    </div>
  );
}

// Wide offer banner shown above the list of templates
export function PriceBanner() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-orange-500 p-6 text-white shadow-xl shadow-fuchsia-500/30 sm:p-8">
      <span aria-hidden="true" className="absolute inset-0 animate-shine bg-[linear-gradient(105deg,transparent_38%,rgba(255,255,255,0.22)_50%,transparent_62%)] motion-reduce:hidden" />
      <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-widest">✨ Template sale</p>
          <h2 className="mt-3 text-2xl font-extrabold !text-white sm:text-3xl">Love a design? Make it yours.</h2>
          <p className="mt-1 text-white/90">Pick any website template below and buy it for just {TEMPLATE_PRICE}.</p>
        </div>
        <div className="flex shrink-0 -rotate-3 flex-col items-center rounded-2xl border-2 border-dashed border-white/80 bg-white px-8 py-3 text-slate-900 shadow-lg">
          <span className="text-xs font-bold uppercase tracking-widest text-fuchsia-600">Any template</span>
          <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-500 bg-clip-text text-6xl font-black leading-tight text-transparent">{TEMPLATE_PRICE}</span>
          <span className="text-xs font-semibold text-slate-500">only</span>
        </div>
      </div>
    </div>
  );
}
