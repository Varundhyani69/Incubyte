import { Link } from 'react-router-dom';
import { Ticket, Mail, Phone, MapPin, Globe, Share2, Users, Code2 } from 'lucide-react';

const SOCIAL = [
  { Icon: Globe,  href: '#', label: 'Website'   },
  { Icon: Share2, href: '#', label: 'Share'      },
  { Icon: Users,  href: '#', label: 'Community'  },
  { Icon: Code2,  href: '#', label: 'GitHub'     },
];

export function Footer() {
  return (
    <footer style={{ background: '#0f0a1e' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-14">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 font-black text-xl mb-4" style={{ color: '#c4b5fd' }}>
              <Ticket className="w-6 h-6" />
              EventBook
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-5 max-w-xs">
              The modern platform for discovering and booking live experiences. Fast, secure, and always up to date.
            </p>
            <div className="flex gap-3">
              {SOCIAL.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/20 transition-all"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-widest mb-5">Quick Links</h3>
            <ul className="space-y-3">
              {[
                { to: '/events',   label: 'Browse Events' },
                { to: '/register', label: 'Create Account' },
                { to: '/login',    label: 'Sign In' },
                { to: '/bookings', label: 'My Tickets' },
              ].map(({ to, label }) => (
                <li key={label}>
                  <Link to={to} className="text-gray-400 text-sm hover:text-purple-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-widest mb-5">Contact</h3>
            <ul className="space-y-3">
              {[
                { Icon: Mail,   text: 'hello@eventbook.dev' },
                { Icon: Phone,  text: '+91 98765 43210' },
                { Icon: MapPin, text: 'Mumbai, India' },
              ].map(({ Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-gray-400 text-sm">
                  <Icon className="w-4 h-4 text-purple-400 flex-shrink-0" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-500 text-xs">© {new Date().getFullYear()} EventBook. All rights reserved.</p>
          <div className="flex gap-5">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(l => (
              <a key={l} href="#" className="text-gray-500 text-xs hover:text-gray-300 transition-colors">{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
