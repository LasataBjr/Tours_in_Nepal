import { Link, NavLink } from 'react-router-dom';
import Container from '../common/Container';
import Logo from '../../assets/images/Logo.png';

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-blue' : 'text-text-primary hover:text-brand-blue'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-surface border-b border-border shadow-xs">
      <Container className="flex items-center justify-between h-20">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img src={Logo} alt="Tours in Nepal" className="h-10 w-auto" />
          {/* <span className="text-2xl font-medium tracking-tight text-brand-blue font-['Georgia',serif]">
            Tours in Nepal
          </span> */}
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
            <NavLink to="/" className={linkClass}>Home</NavLink>
            <NavLink to="/offers" className={linkClass}>About</NavLink>
            <NavLink to="/packages" className={linkClass}>Packages</NavLink>
            <NavLink to="/destinations" className={linkClass}>Destinations</NavLink>          
            <NavLink to="/blog" className={linkClass}>Blog</NavLink>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          <Link
            to="/contact"
            className="text-sm font-medium text-text-primary hover:text-brand-blue hidden sm:block"
          >
            Contact us
          </Link>
          <Link
            to="/packages"
            className="bg-primary-btn hover:bg-btn-hover text-white text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            Book Now
          </Link>
        </div>
      </Container>
    </header>
  );
}