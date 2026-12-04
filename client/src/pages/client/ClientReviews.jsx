import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Star, MessageSquare } from 'lucide-react';

export default function ClientReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reviews/my-reviews')
      .then((res) => {
        if (res.data.success) {
          setReviews(res.data.reviews || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Freelancer Reviews & Ratings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Reviews submitted for student talent on completed projects
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          All Submitted Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-10">
            You haven't left any reviews yet. Complete a contract to rate your hired freelancer!
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700/60 space-y-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="pt-4 first:pt-0 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    {rev.project_title || 'Completed Project'}
                  </span>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-slate-600 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl">
                  "{rev.comment}"
                </p>
                <span className="text-[10px] text-slate-400 block">
                  Reviewed on {new Date(rev.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
