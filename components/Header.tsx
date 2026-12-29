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
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="header-inner">
        {/* Brand */}
        <Link href="/" className="brand" onClick={closeMenu}>
          <img
            src="/assets/mauksh-logo.jpg"
            alt="Mauksh"
            className="brand-logo"
          />
          <span className="brand-name">Mauksh</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="desktop-nav" aria-label="Main navigation">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive ? "is-active" : ""}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="header-actions">
          <a
            href="https://mauksh.com"
            className="shop-cta"
            onClick={closeMenu}
          >
            Our Shop
          </a>

          <button
            type="button"
            className={`menu-button ${menuOpen ? "is-open" : ""}`}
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

      {/* Mobile Navigation Drawer */}
      <nav
        className={`mobile-nav ${menuOpen ? "nav-open" : ""}`}
        aria-label="Mobile navigation"
      >
        <div className="mobile-nav-inner">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={`mobile-link ${isActive ? "is-active" : ""}`}
              >
                {link.label}
              </Link>
            );
          })}
          <a
            href="https://mauksh.com"
            className="mobile-shop-cta"
            onClick={closeMenu}
          >
            Visit Our Shop →
          </a>
        </div>
      </nav>
    </header>
  );
}