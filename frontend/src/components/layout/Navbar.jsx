import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Container from '../common/Container';
import Logo from '../../assets/images/Logo.png';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about-us', label: 'About' },
  { to: '/packages', label: 'Packages' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/blog', label: 'Blog' },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-blue' : 'text-text-primary hover:text-brand-blue'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block rounded-lg px-4 py-3 text-base font-medium transition-colors ${
      isActive ? 'bg-light-accent text-brand-blue' : 'text-text-primary hover:bg-light-accent'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface shadow-xs">
      <Container className="flex h-20 items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img src={Logo} alt="Tours in Nepal" className="h-10 w-auto" />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop action controls */}
        <div className="hidden items-center gap-4 md:flex">
          <Link
            to="/contact-us"
            className="text-sm font-medium text-text-primary transition-colors hover:text-brand-blue"
          >
            Contact us
          </Link>
          <Link
            to="/packages"
            className="rounded-lg bg-primary-btn px-4 py-2 text-sm font-medium text-white transition hover:bg-btn-hover"
          >
            Book Now
          </Link>
        </div>

        {/* Mobile menu toggle — hidden on desktop */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-deep-navy transition hover:bg-light-accent md:hidden"
        >
          {isMenuOpen ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </Container>

      {/* Mobile menu panel — slides open below the header, closes on link click */}
      <div
        className={`overflow-hidden border-t border-border bg-surface transition-all duration-300 ease-in-out md:hidden ${
          isMenuOpen ? 'max-h-[420px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <Container className="flex flex-col gap-1 py-4">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={mobileLinkClass}
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}

          <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
            <Link
              to="/contact-us"
              onClick={() => setIsMenuOpen(false)}
              className="rounded-lg px-4 py-3 text-base font-medium text-text-primary transition hover:bg-light-accent"
            >
              Contact us
            </Link>
            <Link
              to="/packages"
              onClick={() => setIsMenuOpen(false)}
              className="rounded-lg bg-primary-btn px-4 py-3 text-center text-base font-medium text-white transition hover:bg-btn-hover"
            >
              Book Now
            </Link>
          </div>
        </Container>
      </div>
    </header>
  );
}