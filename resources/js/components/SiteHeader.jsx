import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const navigationItems = [
    { id: "layanan", label: "Layanan" },
    { id: "kalkulator", label: "Kalkulator" },
    { id: "aturan-cuci", label: "Aturan Cuci" },
    { id: "alur", label: "Alur" },
    { id: "faq", label: "FAQ" },
    { id: "outlet", label: "Outlet" },
];

function SiteHeader({ profile }) {
    const [activeSection, setActiveSection] = useState("");
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const sections = ["beranda", ...navigationItems.map((item) => item.id)]
            .map((sectionId) => document.getElementById(sectionId))
            .filter(Boolean);

        if (!("IntersectionObserver" in window)) {
            return undefined;
        }

        const observer = new IntersectionObserver(
            () => {
                const focusLine = window.innerHeight * 0.4;
                const currentSection = sections.find((section) => {
                    const bounds = section.getBoundingClientRect();

                    return bounds.top <= focusLine && bounds.bottom > focusLine;
                });

                setActiveSection(
                    currentSection?.id === "beranda"
                        ? ""
                        : (currentSection?.id ?? ""),
                );
            },
            {
                rootMargin: "-35% 0px -55% 0px",
                threshold: 0,
            },
        );

        sections.forEach((section) => observer.observe(section));

        return () => observer.disconnect();
    }, []);

    // Tutup menu mobile ketika tombol Escape ditekan
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === "Escape" && isMobileMenuOpen) {
                setIsMobileMenuOpen(false);
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isMobileMenuOpen]);

    // Kunci scroll body saat menu mobile terbuka untuk kenyamanan interaksi
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [isMobileMenuOpen]);

    // Tutup menu mobile otomatis jika viewport melebar ke ukuran desktop
    useEffect(() => {
        function handleResize() {
            if (window.innerWidth >= 1024) {
                setIsMobileMenuOpen(false);
            }
        }

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    function handleNavClick() {
        setIsMobileMenuOpen(false);
    }

    return (
        <>
            <a
                className="sr-only z-60 bg-ink p-3 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
                href="#konten"
            >
                Lewati ke konten
            </a>
            <header className="site-header sticky top-0 z-50 border-b border-ink/15 bg-butter">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-10">
                    {/* Identitas Brand */}
                    <a
                        className="flex min-w-max items-center gap-2 text-sm font-semibold no-underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#315c70]"
                        href="#beranda"
                        aria-label="PJ Laundry, beranda"
                        onClick={handleNavClick}
                    >
                        <img
                            className="h-9 w-9 object-contain sm:h-11 sm:w-11"
                            src={profile.logo_url}
                            alt="Logo PJ Laundry"
                            width="44"
                            height="44"
                        />
                        <span className="text-xs sm:text-sm tracking-wide">
                            PJ <strong>LAUNDRY</strong>
                        </span>
                    </a>

                    {/* Navigasi Desktop */}
                    <nav
                        className="site-nav hidden items-center justify-center lg:flex"
                        aria-label="Navigasi utama"
                    >
                        {navigationItems.map((item) => {
                            const isActive = activeSection === item.id;

                            return (
                                <a
                                    key={item.id}
                                    className={`site-nav__link text-sm font-semibold no-underline transition-colors ${
                                        isActive ? "site-nav__link--active" : ""
                                    }`}
                                    href={`#${item.id}`}
                                    aria-current={
                                        isActive ? "location" : undefined
                                    }
                                >
                                    {item.label}
                                </a>
                            );
                        })}
                    </nav>

                    {/* Tombol Aksi & Menu Mobile Toggle */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        <a
                            className="hidden min-h-10 items-center justify-center px-3 py-2 text-center text-sm font-semibold text-ink no-underline transition hover:text-[#276c98] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-laundry-blue lg:inline-flex"
                            href="/login"
                        >
                            Masuk
                        </a>
                        <a
                            className="site-header__action hidden min-h-10 items-center justify-center border-2 border-ink bg-ink px-3 py-2 text-center text-sm font-bold text-white no-underline transition hover:bg-ink/80 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-laundry-blue lg:inline-flex"
                            href="/pesan"
                        >
                            Pesan Online
                        </a>

                        {/* Tombol Toggle Hamburger Mobile */}
                        <button
                            type="button"
                            className="site-header__toggle inline-flex h-10 w-10 min-h-11 min-w-11 items-center justify-center border-2 border-ink bg-paper text-ink transition hover:bg-peach focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#315c70] active:scale-95 lg:hidden"
                            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="mobile-navigation"
                            aria-label={
                                isMobileMenuOpen
                                    ? "Tutup menu navigasi"
                                    : "Buka menu navigasi"
                            }
                        >
                            {isMobileMenuOpen ? (
                                <X
                                    className="h-6 w-6 stroke-[2.2]"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Menu
                                    className="h-6 w-6 stroke-[2.2]"
                                    aria-hidden="true"
                                />
                            )}
                        </button>
                    </div>
                </div>

                {/* Dropdown Menu Mobile */}
                {isMobileMenuOpen && (
                    <div
                        id="mobile-navigation"
                        className="site-mobile-navigation mobile-navigation border-b-2 border-ink/20 bg-paper px-4 pt-3 pb-6 shadow-xl lg:hidden"
                    >
                        <nav
                            className="flex flex-col gap-1"
                            aria-label="Navigasi seluler"
                        >
                            {navigationItems.map((item) => {
                                const isActive = activeSection === item.id;

                                return (
                                    <a
                                        key={item.id}
                                        className={`site-mobile-navigation__link flex min-h-12 items-center justify-between px-4 py-3 text-base font-semibold no-underline transition-colors ${
                                            isActive
                                                ? "site-mobile-navigation__link--active"
                                                : ""
                                        }`}
                                        href={`#${item.id}`}
                                        aria-current={
                                            isActive ? "location" : undefined
                                        }
                                        onClick={handleNavClick}
                                    >
                                        <span>{item.label}</span>
                                        {isActive && (
                                            <span className="text-xs font-bold text-[#315c70]">
                                                Aktif
                                            </span>
                                        )}
                                    </a>
                                );
                            })}
                        </nav>

                        <div className="mt-4 border-t border-ink/15 pt-4">
                            <a
                                className="site-header__action site-header__action--mobile flex min-h-12 w-full items-center justify-center border-2 border-ink bg-ink px-4 py-3 text-center text-sm font-bold text-white no-underline transition hover:bg-ink/80 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue"
                                href="/pesan"
                                onClick={handleNavClick}
                            >
                                Pesan Online
                            </a>
                            <a
                                className="mt-2 flex min-h-11 w-full items-center justify-center px-4 py-2.5 text-center text-sm font-semibold text-ink no-underline transition hover:text-[#276c98] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue"
                                href="/login"
                                onClick={handleNavClick}
                            >
                                Masuk ke akun
                            </a>
                            {profile.hours?.length > 0 && (
                                <div className="mt-3 text-center text-xs leading-relaxed text-muted">
                                    <p className="mb-1 font-semibold">Jam operasional</p>
                                    {profile.hours.map((schedule) => (
                                        <p key={schedule.days} className="m-0">
                                            {schedule.days}: {schedule.hours}
                                        </p>
                                    ))}
                                    <p className="mx-auto mt-2 max-w-xs">
                                        {profile.hours_notice}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {/* Backdrop Overlay di luar header (menutup seluruh viewport di belakang header) */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-hidden="true"
                />
            )}
        </>
    );
}

export default SiteHeader;
