import React, { useState } from 'react';
import { ShieldCheck, HeartHandshake, BadgePercent, ArrowRight, CheckCircle2 } from 'lucide-react';

interface CustomerOnboardingProps {
  onComplete: () => void;
  onSkip: () => void;
}

export const CustomerOnboarding: React.FC<CustomerOnboardingProps> = ({ onComplete, onSkip }) => {
  const [step, setStep] = useState(0);

  const slides = [
    {
      title: 'Find Trusted Local Workers',
      subtitle: 'Verified through Community Cooperatives',
      description: 'Connect directly with certified electricians, plumbers, carpenters, and domestic helpers who are verified members of trusted local service cooperatives.',
      icon: ShieldCheck,
      badge: 'Skill & Background Verified',
      accentColor: 'from-emerald-600 to-teal-700',
    },
    {
      title: 'Fair Work, Zero Middlemen',
      subtitle: '92%+ of your payment reaches the worker',
      description: 'Conventional platforms take 25-35% commission cuts. Co-op Connect operates as a fair cooperative marketplace with transparent, standardized fair wage rate cards.',
      icon: BadgePercent,
      badge: '100% Transparent Pricing',
      accentColor: 'from-blue-600 to-indigo-700',
    },
    {
      title: 'Worker Welfare & Benefits',
      subtitle: 'Empowering skilled community technicians',
      description: 'Every booking supports worker health coverage, accidental insurance, and retirement security through the cooperative welfare fund.',
      icon: HeartHandshake,
      badge: 'Community Welfare Enabled',
      accentColor: 'from-amber-600 to-orange-700',
    },
  ];

  const currentSlide = slides[step];
  const IconComponent = currentSlide.icon;

  const handleNext = () => {
    if (step < slides.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="flex flex-col min-h-[580px] justify-between p-6 bg-slate-900 text-white rounded-2xl relative overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-xs text-white">
            CC
          </div>
          <span className="text-xs font-semibold text-slate-300">Co-op Connect • Welcome</span>
        </div>
        <button
          onClick={onSkip}
          className="text-xs font-medium text-slate-400 hover:text-slate-200 px-2 py-1 rounded cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Main Slide Content */}
      <div className="my-auto py-8 z-10 flex flex-col items-center text-center">
        {/* Animated Icon Container */}
        <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${currentSlide.accentColor} flex items-center justify-center text-white shadow-2xl mb-6 border border-white/20 transition-all duration-300`}>
          <IconComponent className="w-12 h-12" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold mb-3">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{currentSlide.badge}</span>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-white mb-2 max-w-xs">
          {currentSlide.title}
        </h2>
        <p className="text-sm font-medium text-emerald-300 mb-3 max-w-xs">
          {currentSlide.subtitle}
        </p>
        <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
          {currentSlide.description}
        </p>
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-800 z-10">
        {/* Step Indicators */}
        <div className="flex items-center gap-2">
          {slides.map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === step ? 'w-8 bg-emerald-500' : 'w-2 bg-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Next / Finish Button */}
        <button
          onClick={handleNext}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg transition-all active:scale-95 cursor-pointer"
        >
          <span>{step === slides.length - 1 ? 'Get Started' : 'Next'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
