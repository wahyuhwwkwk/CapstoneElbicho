import React from 'react';
import { Home, Coffee, Utensils, Popcorn } from 'lucide-react';

const iconMap = {
  'Home': Home,
  'Coffee': Coffee,
  'Utensils': Utensils,
  'Popcorn': Popcorn
};

const Categories = ({ categories, activeCategory, setActiveCategory }) => {
  const allCategory = { id: 'all', name: 'Semua', icon: 'Home' };
  const allCategories = [allCategory, ...categories];

  return (
    <div className="bg-white shadow-md sticky top-32 z-10">
      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex gap-2 overflow-x-auto">
          {allCategories.map(category => {
            const Icon = iconMap[category.icon] || Home;
            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                  activeCategory === category.id
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon size={18} />
                {category.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Categories;