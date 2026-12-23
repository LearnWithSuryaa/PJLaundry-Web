import FullScreenSection from "./FullScreenSection.jsx";

function HeroSection({ profile }) {
    return (
        <FullScreenSection id="beranda">
            <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-4 py-10 sm:gap-8 sm:px-6 sm:py-14 md:grid-cols-[1.05fr_0.95fr] md:gap-12 md:py-16 lg:px-10">
                <div className="hero-copy">
                    <p className="section-kicker text-[#315c70]">
                        Laundry dekat rumah di Bojonegoro
                    </p>
                    <h1 className="hero-title max-w-2xl font-semibold">
                        Laundry bersih,
                        <br />
                        <span className="text-[#276c98]">tanpa drama.</span>
                    </h1>
                    <p className="brand-slogan brand-slogan--hero">{profile.tagline}</p>
                    <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/80 sm:mt-6 sm:text-lg">
                        Pilih layanan laundry sesuai kebutuhan Anda dan serahkan
                        cucian di outlet PJ Laundry yang tersedia di Bojonegoro
                        Kota, Balen, dan Kapas.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-5">
                        <a
                            className="inline-flex min-h-12 items-center justify-center rounded-md border-2 border-ink bg-peach px-5 py-3 font-bold text-ink no-underline shadow-[0_5px_0_rgba(35,52,65,0.15)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#f7ddb3] hover:shadow-[0_8px_0_rgba(35,52,65,0.12)] active:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-laundry-blue"
                            href={profile.whatsapp_url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Pesan sekarang
                        </a>
                        <a
                            className="font-bold underline decoration-ink/40 underline-offset-4 hover:decoration-ink"
                            href="#layanan"
                        >
                            Lihat layanan
                        </a>
                    </div>
                    <p className="mt-7 text-sm font-semibold text-ink/70">
                        {profile.branches.join(" / ")}
                    </p>
                </div>

                <div
                    className="hero-art relative mx-auto grid min-h-85 w-full max-w-132.5 place-items-center sm:min-h-110"
                    aria-label="Logo dan estimasi layanan PJ Laundry"
                >
                    <div
                        className="absolute h-71.25 w-[72%] rotate-[7deg] border border-ink/20 bg-laundry-blue sm:h-87.5"
                        aria-hidden="true"
                    />
                    <div className="relative flex h-72.5 w-[72%] -rotate-3 flex-col items-center justify-between border border-ink/20 bg-paper px-5 py-6 shadow-[8px_10px_0_0_rgba(35,52,65,0.10)] sm:h-88.75 sm:px-7 sm:py-7">
                        <span
                            className="absolute -top-2.5 left-[36%] h-6 w-[28%] rotate-2 bg-peach"
                            aria-hidden="true"
                        />
                        <span className="text-[0.68rem] font-bold uppercase text-ink/70">
                            CUCIAN HARI INI
                        </span>
                        <img
                            className="max-h-47.5 w-[70%] object-contain sm:max-h-56.25"
                            src={profile.logo_url}
                            alt="Logo PJ Laundry"
                            width="512"
                            height="459"
                            fetchPriority="high"
                            decoding="async"
                        />
                        <p className="hero-art__caption font-display text-center text-lg">
                            Dari kiloan sampai satuan
                        </p>
                    </div>
                    <div className="absolute right-0 top-5 flex min-h-18.5 min-w-32.5 rotate-3 flex-col justify-center border border-ink/20 bg-peach px-4 py-2 shadow-[4px_5px_0_0_rgba(35,52,65,0.10)] sm:right-2 sm:top-10">
                        <span className="text-[0.65rem] font-bold text-ink/70">
                            EXPRESS
                        </span>
                        <strong className="font-display text-xl">
                            3-5 jam
                        </strong>
                    </div>
                    <div className="absolute bottom-5 left-0 flex min-h-18.5 min-w-32.5 -rotate-3 flex-col justify-center border border-ink/20 bg-sky px-4 py-2 shadow-[4px_5px_0_0_rgba(35,52,65,0.10)] sm:bottom-10">
                        <span className="text-[0.65rem] font-bold text-ink/70">
                            REGULER
                        </span>
                        <strong className="font-display text-xl">
                            1-2 hari
                        </strong>
                    </div>
                </div>
            </div>
        </FullScreenSection>
    );
}

export default HeroSection;
