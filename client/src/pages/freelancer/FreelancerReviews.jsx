import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Star, MessageSquare, CheckCircle2 } from 'lucide-react';

export default function FreelancerReviews() {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(5.0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reviews/my-reviews')
      .then((res) => {
        if (res.data.success) {
          setReviews(res.data.reviews || []);
          setAverageRating(res.data.averageRating || 5.0);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Client Reviews & Ratings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Verified client testimonials and performance feedback from completed projects
        </p>
      </div>

      {/* Rating Overview Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-8 shadow-sm">
        <div className="text-center sm:text-left space-y-1">
          <span className="text-5xl font-black text-slate-900 dark:text-white">
            {averageRating}
          </span>
          <div className="flex items-center justify-center sm:justify-start gap-1 text-amber-400 py-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} className="w-5 h-5 fill-amber-400" />
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Based on {reviews.length} client evaluations
          </p>
        </div>

        <div className="h-16 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />

        <div className="flex-1 space-y-2 text-xs text-slate-600 dark:text-slate-300">
          <p className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            100% of reviews are from verified paid project contracts.
          </p>
          <p className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Maintaining 4.8+ rating unlocks priority project recommendations.
          </p>
        </div>
      </div>

      {/* Reviews List */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          All Client Feedback ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-10">
            No reviews yet. Complete your first project to receive feedback from your client!
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700/60 space-y-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="pt-4 first:pt-0 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={rev.reviewer_avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=Client'}
                      alt={rev.reviewer_name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {rev.reviewer_name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {rev.project_title}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl">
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
