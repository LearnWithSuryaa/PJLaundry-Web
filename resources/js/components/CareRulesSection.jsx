import FullScreenSection from './FullScreenSection.jsx';

function CareRulesSection({ careFlags, customerGuidelines }) {
    return (
        <FullScreenSection id="aturan-cuci" className="bg-[#315c70] py-12 text-white sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
                <div className="mb-8 max-w-2xl sm:mb-9">
                    <p className="section-kicker text-white/80">Kenali sebelum menyerahkan</p>
                    <h2 className="section-title text-white">Panduan &amp; Aturan Cuci</h2>
                    <p className="section-description section-description--inverse">Untuk bahan berisiko, sampaikan kondisinya kepada staf sebelum proses dimulai.</p>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    {careFlags.map((flag) => (
                        <article key={flag.tone} className={`soft-card rounded-[1.15rem] border border-ink/20 p-5 text-ink shadow-[0_12px_28px_rgba(35,52,65,0.08)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_32px_rgba(35,52,65,0.12)] ${flag.tone === 'green' ? 'bg-flag-green md:-rotate-1' : flag.tone === 'yellow' ? 'bg-flag-yellow md:translate-y-2' : 'bg-flag-red md:rotate-1'}`}>
                            <p className="mb-3 text-xs font-bold uppercase text-ink/70">{flag.label}</p>
                            <h3 className="font-display text-2xl font-semibold leading-tight">{flag.title}</h3>
                            <ul className="mt-4 grid gap-2">
                                {flag.items.map((item) => <li key={item} className="border-t border-ink/20 pt-2 text-sm leading-relaxed">{item}</li>)}
                            </ul>
                            <div className="mt-5 border-t border-ink/25 pt-4">
                                <h4 className="text-sm font-bold">Penanganan</h4>
                                <ul className="mt-2 grid gap-2">
                                    {flag.handling.map((item) => <li key={item} className="text-sm leading-relaxed text-ink/80">{item}</li>)}
                                </ul>
                            </div>
                            {flag.notice && <p className="mt-4 border-t-2 border-ink/40 pt-3 text-sm font-bold leading-relaxed">{flag.notice}</p>}
                        </article>
                    ))}
                </div>
                <div className="mt-10 border-t border-white/30 pt-7">
                    <h3 className="font-display text-2xl font-semibold">Panduan tambahan untuk pelanggan</h3>
                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                        {customerGuidelines.map((guideline) => (
                            <article key={guideline.title} className="soft-card rounded-2xl border border-white/25 bg-white/10 p-4 shadow-[0_10px_20px_rgba(17,32,42,0.08)] transition-all duration-200 hover:-translate-y-1 hover:bg-white/12">
                                <h4 className="font-bold">{guideline.title}</h4>
                                <p className="mt-2 text-sm leading-relaxed text-white/85">{guideline.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </FullScreenSection>
    );
}

export default CareRulesSection;
