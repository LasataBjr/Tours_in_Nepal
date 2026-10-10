import { Link } from 'react-router-dom';
import Container from '../common/Container';
import { useSiteSettings } from '../../context/SiteSettingContext';

export default function Footer() {
  const { settings } = useSiteSettings();

  const brandName = settings.company_name || settings.site_title || 'Tours in Nepal';
  const siteTagline = settings.site_tagline || 'Authentic Himalayan trekking and customized cultural tours designed around your timeline and travel goals.';

  return (
    <footer className="bg-deep-navy text-white py-12 border-t border-border mt-auto">
      <Container className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div>
          <h3 className="text-white font-medium text-base mb-3">{brandName}</h3>
          <p className="text-text-muted text-sm leading-relaxed">
            {siteTagline}
          </p>
        </div>

        <div>
          <h4 className="text-white font-medium text-sm mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm text-text-muted">
            <li><Link to="/packages" className="hover:text-white transition">All Packages</Link></li>
            <li><Link to="/destinations" className="hover:text-white transition">Destinations</Link></li>
            <li><Link to="/offers" className="hover:text-white transition">Special Offers</Link></li>
            <li><Link to="/blog" className="hover:text-white transition">Travel Blog</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-medium text-sm mb-3">Support</h4>
          <ul className="space-y-2 text-sm text-text-muted">
            <li><Link to="/contact-us" className="hover:text-white transition">Contact Support</Link></li>
            <li><Link to="/custom-trip-inquiries" className="hover:text-white transition">Plan a Custom Trip</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-medium text-sm mb-3">Gateway & Security</h4>
          <p className="text-text-muted text-sm">
            Protected transactions via verified domestic and international banking rails.
          </p>
        </div>
      </Container>

      <div className="border-t border-white/10 pt-6">
        <Container className="flex flex-col sm:flex-row items-center justify-between text-xs text-text-muted">
          <p>&copy; {new Date().getFullYear()} {brandName}. All rights reserved.</p>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <Link to="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link>
            <Link to="/terms-and-conditions" className="hover:text-white transition">Terms & Conditions</Link>
            <Link to="/cancellation-policy" className="hover:text-white transition">Payment & Cancellation Policy</Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}