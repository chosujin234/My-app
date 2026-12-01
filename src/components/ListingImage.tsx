import { useState } from 'react';
import { BookOpen, Cpu, Home, Shirt, Sparkles } from 'lucide-react';

interface ListingImageProps {
  src: string | null;
  alt: string;
  category: string;
  className?: string;
}

export function ListingImage({ src, alt, category, className = '' }: ListingImageProps) {
  const [hasError, setHasError] = useState(false);

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const getCategoryStyle = () => {
    if (category.includes('교재')) {
      return {
        bg: 'from-indigo-50 via-blue-50 to-indigo-100',
        icon: <BookOpen className="w-10 h-10 text-[#3325D3]/70" strokeWidth={1.6} />,
      };
    }
    if (category.includes('유니폼') || category.includes('실습복')) {
      return {
        bg: 'from-slate-100 via-indigo-50 to-slate-200',
        icon: <Shirt className="w-10 h-10 text-slate-700/75" strokeWidth={1.6} />,
      };
    }
    if (category.includes('기자재') || category.includes('노트북')) {
      return {
        bg: 'from-emerald-50 via-teal-50 to-emerald-100',
        icon: <Cpu className="w-10 h-10 text-emerald-700/70" strokeWidth={1.6} />,
      };
    }
    if (category.includes('나눔')) {
      return {
        bg: 'from-orange-50 via-amber-50 to-orange-100',
        icon: <Sparkles className="w-10 h-10 text-[#FF5A2B]/80" strokeWidth={1.6} />,
      };
    }
    return {
      bg: 'from-amber-50 via-orange-50 to-stone-100',
      icon: <Home className="w-10 h-10 text-amber-700/70" strokeWidth={1.6} />,
    };
  };

  const style = getCategoryStyle();

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${style.bg} flex flex-col items-center justify-center p-4 text-center ${className}`}
    >
      <div className="w-16 h-16 rounded-2xl bg-white/80 shadow-sm flex items-center justify-center mb-2">
        {style.icon}
      </div>
      <span className="text-[11px] font-medium text-slate-600 line-clamp-2 max-w-[140px]">
        {alt}
      </span>
    </div>
  );
}
