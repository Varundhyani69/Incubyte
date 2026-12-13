import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const FAQS = [
  {
    q: 'What is EventBook?',
    a: 'EventBook is a modern event ticket booking platform for discovering, booking, and managing tickets for concerts, sports, theatre, and conferences all in one place.',
  },
  {
    q: 'Is my credit card information stored?',
    a: 'No. We never store raw card data. All payments go through PCI-DSS compliant payment gateways. We only retain a masked reference for your records.',
  },
  {
    q: 'How much does it cost to use EventBook?',
    a: 'Browsing and buying is free for attendees. A small service fee shown before checkout applies per ticket. Organisers pay a flat monthly subscription with no per-ticket cuts.',
  },
  {
    q: 'Can I cancel or transfer my ticket?',
    a: 'You can cancel any confirmed booking up until the event starts. Cancellation returns all tickets to the available pool and updates your booking status immediately.',
  },
  {
    q: 'How do I receive my tickets?',
    a: 'Tickets are delivered instantly as digital entries in your My Tickets dashboard. Each ticket includes a unique booking reference you can present at the venue.',
  },
  {
    q: 'What happens if an event is cancelled?',
    a: 'If an organiser cancels an event, all confirmed bookings are automatically cancelled and seats are released. You will receive an in-app notification immediately.',
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left hover:bg-gray-50 transition-colors"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
      >
        <span className="font-semibold text-gray-900 text-sm">{q}</span>
        <span
          className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-colors"
          style={open ? { background: '#6C3CE5' } : { background: '#f3f4f6' }}
        >
          {open
            ? <Minus className="w-3.5 h-3.5 text-white" />
            : <Plus className="w-3.5 h-3.5 text-gray-600" />}
        </span>
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-48' : 'max-h-0'}`}
        aria-hidden={!open}
      >
        <p className="px-6 pb-5 text-gray-500 text-sm leading-relaxed">{a}</p>
      </div>
    </div>
  );
}

export function FAQ() {
  return (
    <section className="bg-gray-50 py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-3 text-purple-700 bg-purple-100">
            FAQ
          </span>
          <h2 className="text-4xl font-black text-gray-900">Common questions</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map(f => <FAQItem key={f.q} q={f.q} a={f.a} />)}
        </div>
      </div>
    </section>
  );
}
