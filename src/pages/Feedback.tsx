import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { 
  Star, 
  MessageSquare, 
  Send,
  User as UserIcon,
  Quote
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Feedback() {
  const { user } = useAuth();
  const { feedbacks, addFeedback } = useData();
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    addFeedback({
      userId: user!.id,
      message,
      rating
    });

    toast.success('Thank you for your feedback!');
    setMessage('');
    setRating(5);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">City Amenities Feedback</h1>
        <p className="text-slate-600 dark:text-slate-400">Your feedback helps us improve city services and facilities.</p>
      </div>

      {/* Feedback Form */}
      <div className="rounded-2xl bg-white p-8 shadow-sm dark:bg-slate-800">
        <h3 className="mb-6 text-lg font-semibold text-slate-900 dark:text-white">Share your experience</h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">How would you rate our amenities?</label>
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`rounded-full p-2 transition-colors ${
                    star <= rating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'
                  }`}
                >
                  <Star className={`h-8 w-8 ${star <= rating ? 'fill-current' : ''}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Your Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder="Tell us what you think..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            <Send className="h-5 w-5" />
            <span>Submit Feedback</span>
          </button>
        </form>
      </div>

      {/* Feedback List */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Community Feedback</h3>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {feedbacks.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-500">No feedback yet. Be the first to share!</div>
          ) : (
            feedbacks.slice().reverse().map((f) => (
              <div key={f.id} className="relative rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
                <Quote className="absolute right-6 top-6 h-8 w-8 text-slate-100 dark:text-slate-700" />
                <div className="flex items-center space-x-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700">
                    <UserIcon className="h-6 w-6 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Resident</p>
                    <div className="flex text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3 w-3 ${i < f.rating ? 'fill-current' : 'text-slate-200 dark:text-slate-600'}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {f.message}
                </p>
                <p className="mt-4 text-[10px] uppercase tracking-wider text-slate-400">
                  {new Date(f.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
