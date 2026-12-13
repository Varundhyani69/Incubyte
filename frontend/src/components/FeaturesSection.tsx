import { CreditCard, Star, MapPin, Wallet, BarChart3, Gift } from 'lucide-react';

const FEATURES = [
  {
    Icon: CreditCard,
    title: 'Purchase Tickets Easily',
    desc: 'Secure checkout in under 30 seconds. No hidden fees, no account needed to browse.',
    color: 'text-purple-600', bg: 'bg-purple-50',
  },
  {
    Icon: Star,
    title: 'Hand-Picked Collections',
    desc: 'Our curators surface only the highest-rated events so you never waste a weekend.',
    color: 'text-blue-600', bg: 'bg-blue-50',
  },
  {
    Icon: MapPin,
    title: 'Venue & Ticket History',
    desc: 'Full history of every event you have attended, all in one tidy digital wallet.',
    color: 'text-green-600', bg: 'bg-green-50',
  },
  {
    Icon: Wallet,
    title: 'Multiple Payment Options',
    desc: 'Pay by card, UPI, net banking or saved wallet balance — your choice every time.',
    color: 'text-orange-600', bg: 'bg-orange-50',
  },
  {
    Icon: BarChart3,
    title: 'Event Ticket Sales',
    desc: 'Organisers get real-time analytics on sales, check-ins, and revenue split by channel.',
    color: 'text-pink-600', bg: 'bg-pink-50',
  },
  {
    Icon: Gift,
    title: 'Extra Cashback Points',
    desc: 'Earn points on every purchase. Redeem them for discounts on your next booking.',
    color: 'text-indigo-600', bg: 'bg-indigo-50',
  },
];

export function FeaturesSection() {
  return (
    <section className="bg-gray-50 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-3 text-purple-700 bg-purple-100">
            Why EventBook
          </span>
          <h2 className="text-4xl font-black text-gray-900 mb-4">Everything you need to<br />book with confidence</h2>
          <p className="text-gray-500 max-w-xl mx-auto">From discovery to door, we handle every step so you can focus on the experience.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ Icon, title, desc, color, bg }) => (
            <div
              key={title}
              className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-100 group"
            >
              <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
