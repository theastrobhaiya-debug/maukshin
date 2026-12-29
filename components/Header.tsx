"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/horoscope", label: "Horoscope" },
  { href: "/kundali-matching", label: "Kundali Matching" },
  { href: "/daily-energy", label: "Daily Energy" },
  { href: "/numerology", label: "Vedic Numerology" },
  { href: "/numerologyreport", label: "Full Report" },
  { href: "/name-checker", label: "Name Checker" },
  { href: "/founder", label: "Founder" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <style>{`
        .mk-header {
          position: sticky;
          top: 0;
          z-index: 1000;
          background: rgba(255, 252, 245, 0.94);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(184, 134, 11, 0.16);
          transition: box-shadow 0.25s ease, background 0.25s ease;
          font-family: inherit;
        }

        .mk-header.mk-scrolled {
          background: rgba(255, 252, 245, 0.98);
          box-shadow: 0 6px 20px rgba(45, 30, 10, 0.08);
        }

        .mk-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 18px;
          height: 68px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }

        .mk-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          flex-shrink: 0;
        }

        .mk-logo {
          height: 40px;
          width: 40px;
          border-radius: 50%;
          object-fit: cover;
          border: 1.5px solid rgba(184, 134, 11, 0.35);
          display: block;
        }

        .mk-brand-name {
          font-size: 1.15rem;
          font-weight: 700;
          letter-spacing: 0.03em;
          color: #2c1e12;
        }

        .mk-desktop-nav {
          display: none;
          align-items: center;
          gap: 4px;
        }

        .mk-nav-link {
          padding: 8px 11px;
          font-size: 0.87rem;
          font-weight: 500;
          color: #4a3728;
          text-decoration: none;
          border-radius: 8px;
          white-space: nowrap;
          transition: color 0.2s ease, background 0.2s ease;
        }

        .mk-nav-link:hover {
          color: #8b5a00;
          background: rgba(184, 134, 11, 0.09);
        }

        .mk-nav-link.mk-active {
          color: #8b5a00;
          font-weight: 600;
          background: rgba(184, 134, 11, 0.14);
        }

        .mk-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .mk-shop-cta {
          padding: 8px 15px;
          border-radius: 999px;
          background: linear-gradient(135deg, #c69214, #8b5a00);
          color: #ffffff;
          font-size: 0.84rem;
          font-weight: 600;
          text-decoration: none;
          white-space: nowrap;
          box-shadow: 0 3px 10px rgba(139, 90, 0, 0.22);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }

        .mk-shop-cta:hover {
          transform: translateY(-1px);
          box-shadow: 0 5px 14px rgba(139, 90, 0, 0.28);
        }

        .mk-menu-btn {
          width: 40px;
          height: 40px;
          border: 1px solid rgba(184, 134, 11, 0.28);
          border-radius: 10px;
          background: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 5px;
          cursor: pointer;
          padding: 0;
        }

        .mk-menu-btn span {
          display: block;
          width: 18px;
          height: 2px;
          border-radius: 2px;
          background: #3d2b1f;
          transition: transform 0.25s ease, opacity 0.2s ease;
        }

        .mk-menu-btn.mk-open span:nth-child(1) {
          transform: translateY(7px) rotate(45deg);
        }
        .mk-menu-btn.mk-open span:nth-child(2) {
          opacity: 0;
        }
        .mk-menu-btn.mk-open span:nth-child(3) {
          transform: translateY(-7px) rotate(-45deg);
        }

        .mk-mobile-nav {
          display: none;
          background: #fffcf5;
          border-top: 1px solid rgba(184, 134, 11, 0.14);
          padding: 10px 18px 18px;
          flex-direction: column;
          gap: 4px;
          box-shadow: 0 12px 24px rgba(45, 30, 10, 0.08);
        }

        .mk-mobile-nav.mk-open {
          display: flex;
        }

        .mk-mobile-link {
          padding: 11px 14px;
          font-size: 0.95rem;
          font-weight: 500;
          color: #3d2b1f;
          text-decoration: none;
          border-radius: 10px;
          transition: background 0.18s ease, color 0.18s ease;
        }

        .mk-mobile-link:hover,
        .mk-mobile-link.mk-active {
          background: rgba(184, 134, 11, 0.14);
          color: #8b5a00;
          font-weight: 600;
        }

        .mk-mobile-shop {
          margin-top: 8px;
          padding: 12px;
          text-align: center;
          border-radius: 10px;
          background: linear-gradient(135deg, #c69214, #8b5a00);
          color: #ffffff;
          font-size: 0.92rem;
          font-weight: 600;
          text-decoration: none;
        }

        @media (min-width: 1080px) {
          .mk-desktop-nav {
            display: flex;
          }
          .mk-menu-btn,
          .mk-mobile-nav {
            display: none !important;
          }
        }
      `}</style>

      <header className={`mk-header ${scrolled ? "mk-scrolled" : ""}`}>
        <div className="mk-inner">
          <Link href="/" className="mk-brand" onClick={closeMenu}>
            <img
              src="/assets/mauksh-logo.jpg"
              alt="Mauksh"
              className="mk-logo"
            />
            <span className="mk-brand-name">Mauksh</span>
          </Link>

          <nav className="mk-desktop-nav" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`mk-nav-link ${pathname === link.href ? "mk-active" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mk-actions">
            <a
              href="https://mauksh.com"
              className="mk-shop-cta"
              onClick={closeMenu}
            >
              Our Shop
            </a>

            <button
              type="button"
              className={`mk-menu-btn ${menuOpen ? "mk-open" : ""}`}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        <nav
          className={`mk-mobile-nav ${menuOpen ? "mk-open" : ""}`}
          aria-label="Mobile navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              className={`mk-mobile-link ${pathname === link.href ? "mk-active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
          <a
            href="https://mauksh.com"
            className="mk-mobile-shop"
            onClick={closeMenu}
          >
            Visit Our Shop →
          </a>
        </nav>
      </header>
    </>
  );
}