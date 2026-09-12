import React from 'react';
import {
  Zap,
  Wrench,
  Hammer,
  Paintbrush,
  Sparkles,
  Tv,
  Sprout,
  HeartHandshake,
  Car,
  Utensils,
  ShieldCheck,
  Award,
  CheckCircle2,
  Clock,
  MapPin,
  Star,
  Phone,
  Calendar,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Users,
  Building2,
  FileText,
  BadgePercent,
  Check,
  X,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Lock,
  Compass,
  DollarSign,
  Heart,
  Info,
} from 'lucide-react';

interface IconRendererProps {
  name: string;
  className?: string;
}

export const IconRenderer: React.FC<IconRendererProps> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'Zap':
      return <Zap className={className} />;
    case 'Wrench':
      return <Wrench className={className} />;
    case 'Hammer':
      return <Hammer className={className} />;
    case 'Paintbrush':
      return <Paintbrush className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Tv':
      return <Tv className={className} />;
    case 'Sprout':
      return <Sprout className={className} />;
    case 'HeartHandshake':
      return <HeartHandshake className={className} />;
    case 'Car':
      return <Car className={className} />;
    case 'Utensils':
      return <Utensils className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'CheckCircle2':
      return <CheckCircle2 className={className} />;
    case 'Clock':
      return <Clock className={className} />;
    case 'MapPin':
      return <MapPin className={className} />;
    case 'Star':
      return <Star className={className} />;
    case 'Phone':
      return <Phone className={className} />;
    case 'Calendar':
      return <Calendar className={className} />;
    case 'TrendingUp':
      return <TrendingUp className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Building2':
      return <Building2 className={className} />;
    case 'FileText':
      return <FileText className={className} />;
    case 'BadgePercent':
      return <BadgePercent className={className} />;
    default:
      return <Wrench className={className} />;
  }
};
