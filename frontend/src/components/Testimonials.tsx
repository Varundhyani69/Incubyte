import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Concert-goer',
    avatar: 'PS',
    rating: 5,
    text: "Bought tickets for a sold-out show in literally 90 seconds. The confirmation was instant and the QR code worked perfectly at the gate.",
    color: 'bg-purple-100 text-purple-700',
  },
  {
    name: 'Rahul Mehta',
    role: 'Sports fan',
    avatar: 'RM',
    rating: 5,
    text: "Best ticketing app I've ever used. The seat availability updates in real time so I never miss out when demand spikes.",
    color: 'bg-blue-100 text-blue-700',
  },
  {
    name: 'Anjali Patel',
    role: 'Theatre enthusiast',
    avatar: 'AP',
    rating: 5,
    text: "The cancellation flow is so smooth. Full seat refund, zero hassle. I've started booking more because I know I can cancel if plans change.",
    color: 'bg-green-100 text-green-700',
  },
  {
    name: 'Vikram Nair',
    role: 'Event organiser',
    avatar: 'VN',
    rating: 5,
    text: 'The admin dashboard gives me everything I need: real-time sales, seat counts, revenue. Set up our conference in under an hour.',
    color: 'bg-orange-100 text-orange-700',
  },
  {
    name: 'Sneha Kapoor',
    role: 'Music lover',
    avatar: 'SK',
    rating: 5,
    text: 'Love the category filters and the countdown timer on each event card. Never missed a presale since I started using this.',
    color: 'bg-pink-100 text-pink-700',
  },
];

function Stars({ n }: { n: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`w-4 h-4 ${i < n ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`} />
      ))}
    </div>
  );
}

export function Testimonials() {
  const [idx, setIdx] = useState(0);
  const visible = 3;
  const max = TESTIMONIALS.length - visible;

  const prev = () => setIdx(i => Math.max(0, i - 1));
  const next = () => setIdx(i => Math.min(max, i + 1));

  return (
    <section className="bg-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-3 text-purple-700 bg-purple-100">
              Testimonials
            </span>
            <h2 className="text-4xl font-black text-gray-900">What our users say</h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={prev}
              disabled={idx === 0}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-purple-400 hover:text-purple-600 disabled:opacity-30 transition-all"
              aria-label="Previous testimonials"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={next}
              disabled={idx >= max}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-purple-400 hover:text-purple-600 disabled:opacity-30 transition-all"
              aria-label="Next testimonials"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
          {TESTIMONIALS.slice(idx, idx + visible).map(t => (
            <div
              key={t.name}
              className="bg-gray-50 rounded-2xl p-6 border border-gray-100 flex flex-col gap-4 hover:shadow-md transition-shadow"
            >
              <Stars n={t.rating} />
              <p className="text-gray-700 text-sm leading-relaxed flex-1">"{t.text}"</p>
              <div className="flex items-center gap-3 pt-2 border-t border-gray-200">
                <div className={`w-10 h-10 rounded-full ${t.color} flex items-center justify-center font-bold text-sm flex-shrink-0`}>
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: max + 1 }).map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === idx ? 'w-6 bg-purple-600' : 'bg-gray-300'}`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
