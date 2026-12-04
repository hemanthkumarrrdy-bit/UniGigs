import React from 'react';
import Category3DCard from './Category3DCard';

export default function Categories3DShowcase({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {categories.map((cat, idx) => (
        <Category3DCard key={cat.id} category={cat} index={idx} />
      ))}
    </div>
  );
}
