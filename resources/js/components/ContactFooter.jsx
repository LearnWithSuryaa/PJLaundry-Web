const footerLinks = [
    { id: 'layanan', label: 'Daftar layanan' },
    { id: 'kalkulator', label: 'Kalkulator harga' },
    { id: 'aturan-cuci', label: 'Panduan perawatan' },
    { id: 'alur', label: 'Proses layanan' },
    { id: 'faq', label: 'Pertanyaan umum' },
    { id: 'outlet', label: 'Daftar outlet' },
];

function ContactFooter({ profile }) {
    return (
        <footer id="kontak" className="site-footer">
            <div className="site-footer__intro">
                <div className="site-footer__intro-inner">
                    <div className="site-footer__brand">
                        <a className="site-footer__brand-link" href="#beranda" aria-label="PJ Laundry, kembali ke beranda">
                            <img src={profile.logo_url} alt="" width="48" height="48" />
                            <span>PJ <strong>LAUNDRY</strong></span>
                        </a>
                        <p className="brand-slogan brand-slogan--footer">{profile.tagline}</p>
                        <p>Layanan laundry praktis untuk kebutuhan harian Anda, tersedia di Bojonegoro Kota, Balen, dan Kapas.</p>
                    </div>
                    <div className="site-footer__cta">
                        <p>Perlu informasi layanan atau konfirmasi jadwal?</p>
                        <a
                            href={profile.whatsapp_url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Hubungi PJ Laundry via WhatsApp
                        </a>
                    </div>
                </div>
            </div>

            <div className="site-footer__details">
                <div className="site-footer__details-inner">
                    <section className="site-footer__detail" aria-labelledby="footer-outlet">
                        <h2 id="footer-outlet">Alamat outlet</h2>
                        <address>{profile.address}</address>
                        <a
                            className="site-footer__text-link"
                            href={profile.maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Petunjuk lokasi
                        </a>
                    </section>

                    <section className="site-footer__detail" aria-labelledby="footer-hours">
                        <h2 id="footer-hours">Jam buka</h2>
                        <ul className="site-footer__hours">
                            {profile.hours.map((schedule) => (
                                <li key={schedule.days}>
                                    <span>{schedule.days}</span>
                                    <span>{schedule.hours}</span>
                                </li>
                            ))}
                        </ul>
                        <p className="site-footer__hours-notice">{profile.hours_notice}</p>
                    </section>

                    <nav className="site-footer__detail" aria-label="Menu informasi layanan">
                        <h2>Layanan &amp; informasi</h2>
                        <ul className="site-footer__links">
                            {footerLinks.map((item) => (
                                <li key={item.id}>
                                    <a href={`#${item.id}`}>{item.label}</a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
            </div>

            <div className="site-footer__bottom">
                <div className="site-footer__bottom-inner">
                    <span>&copy; {new Date().getFullYear()} PJ Laundry</span>
                    <a href="#beranda">Kembali ke atas</a>
                </div>
            </div>
        </footer>
    );
}

export default ContactFooter;
