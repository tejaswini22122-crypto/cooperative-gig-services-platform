import React, { useState } from 'react';
import { Booking, LanguageCode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  Star, 
  CheckCircle2, 
  Heart, 
  AlertCircle, 
  Sparkles, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

interface RatingModalProps {
  booking: Booking;
  currentLang: LanguageCode;
  onSubmitRating: (ratingData: { stars: number; feedback: string; tags: string[]; tipAmount: number }) => void;
  onReportIssue: () => void;
}

export const RatingModal: React.FC<RatingModalProps> = ({
  booking,
  currentLang,
  onSubmitRating,
  onReportIssue,
}) => {
  const [stars, setStars] = useState(5);
  const [hoverStars, setHoverStars] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['Punctual & Courteous', 'Transparent Pricing']);
  const [tipAmount, setTipAmount] = useState<number>(30);

  const availableTags = [
    'Punctual & Courteous',
    'Certified Technician',
    'Clean & Tidy Work',
    'Transparent Pricing',
    'High Quality Material',
    'Explains Well',
  ];

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitRating({
      stars,
      feedback: feedback || 'Prompt and highly professional cooperative service. Very satisfied!',
      tags: selectedTags,
      tipAmount,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-8 animate-in fade-in duration-200">
      {/* Success Header */}
      <div className="text-center space-y-2 pt-2">
        <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
          Payment Confirmed & Service Settled!
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Please rate your experience with <strong>{booking.workerName}</strong> from{' '}
          <strong>{booking.cooperativeSociety}</strong>.
        </p>
      </div>

      {/* Star Rating Box */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 text-center shadow-sm space-y-3">
        <span className="text-xs font-bold text-slate-700 uppercase">Rate Worker Craftsmanship</span>
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              type="button"
              key={star}
              onMouseEnter={() => setHoverStars(star)}
              onMouseLeave={() => setHoverStars(0)}
              onClick={() => setStars(star)}
              className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
            >
              <Star
                className={`w-9 h-9 ${
                  (hoverStars || stars) >= star
                    ? 'text-amber-500 fill-amber-500 drop-shadow-sm'
                    : 'text-slate-200'
                }`}
              />
            </button>
          ))}
        </div>
        <p className="text-xs font-bold text-amber-700">
          {stars === 5 && '⭐⭐⭐⭐⭐ Exceptional Cooperative Service!'}
          {stars === 4 && '⭐⭐⭐⭐ Very Good Work'}
          {stars === 3 && '⭐⭐⭐ Average Experience'}
          {stars <= 2 && 'Needs Improvement'}
        </p>
      </div>

      {/* Feedback Tags */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
        <span className="text-xs font-bold text-slate-900 block">
          What did you appreciate the most?
        </span>
        <div className="flex flex-wrap gap-2">
          {availableTags.map((tag) => (
            <button
              type="button"
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                selectedTags.includes(tag)
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="pt-2">
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={2}
            placeholder="Write a brief review to help your local cooperative society..."
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Direct Worker Tip */}
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            <h4 className="font-bold text-xs sm:text-sm text-slate-900">
              Add a Gratuity Tip for {booking.workerName}?
            </h4>
          </div>
          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
            100% to Worker
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[0, 20, 50, 100].map((amt) => (
            <button
              type="button"
              key={amt}
              onClick={() => setTipAmount(amt)}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                tipAmount === amt
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-white border border-amber-200 text-amber-900 hover:bg-amber-100'
              }`}
            >
              {amt === 0 ? 'No Tip' : `₹${amt}`}
            </button>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="space-y-2">
        <button
          type="submit"
          className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Submit Review & Return to Home</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onReportIssue}
          className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors flex items-center justify-center gap-1 cursor-pointer"
        >
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Report an issue or raise a cooperative grievance</span>
        </button>
      </div>
    </form>
  );
};
