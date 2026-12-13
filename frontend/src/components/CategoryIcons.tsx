import { useNavigate } from 'react-router-dom';
import { Music, Trophy, Palette, Mic, Monitor, Briefcase, Wrench, Utensils } from 'lucide-react';

const CATEGORIES = [
  { label: 'Concerts',     value: 'concert',    Icon: Music,     bg: 'bg-purple-100',  text: 'text-purple-700' },
  { label: 'Sports',       value: 'sports',     Icon: Trophy,    bg: 'bg-green-100',   text: 'text-green-700'  },
  { label: 'Theatre',      value: 'theatre',    Icon: Palette,   bg: 'bg-orange-100',  text: 'text-orange-700' },
  { label: 'Stand-up',     value: 'theatre',    Icon: Mic,       bg: 'bg-pink-100',    text: 'text-pink-700'   },
  { label: 'Online',       value: 'conference', Icon: Monitor,   bg: 'bg-blue-100',    text: 'text-blue-700'   },
  { label: 'Conferences',  value: 'conference', Icon: Briefcase, bg: 'bg-indigo-100',  text: 'text-indigo-700' },
  { label: 'Workshops',    value: 'conference', Icon: Wrench,    bg: 'bg-yellow-100',  text: 'text-yellow-700' },
  { label: 'Food & Drink', value: 'concert',    Icon: Utensils,  bg: 'bg-red-100',     text: 'text-red-700'    },
];

export function CategoryIcons() {
  const navigate = useNavigate();

  return (
    <section className="bg-white py-12 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl font-bold text-gray-900 mb-7 text-center">Browse by Category</h2>
        <div className="flex gap-5 overflow-x-auto no-scrollbar pb-2 justify-start sm:justify-center">
          {CATEGORIES.map(({ label, value, Icon, bg, text }) => (
            <button
              key={label}
              onClick={() => navigate(`/events?category=${value}`)}
              className="flex flex-col items-center gap-2.5 flex-shrink-0 group"
            >
              <div className={`w-16 h-16 rounded-2xl ${bg} flex items-center justify-center group-hover:scale-110 transition-transform duration-200 shadow-sm`}>
                <Icon className={`w-7 h-7 ${text}`} />
              </div>
              <span className="text-xs font-semibold text-gray-600 group-hover:text-purple-700 transition-colors whitespace-nowrap">
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
