import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Code,
  Smartphone,
  Layout,
  Palette,
  Bot,
  Cpu,
  Database,
  BarChart2,
  TrendingUp,
  Feather,
  Video,
  Terminal,
  Coffee,
  Binary,
  Cloud,
  Shield,
  Briefcase,
  Camera,
  ArrowRight
} from 'lucide-react';

export const CATEGORY_ICONS = {
  'web-development': Code,
  'app-development': Smartphone,
  'ui-ux-design': Layout,
  'graphic-design': Palette,
  'artificial-intelligence': Bot,
  'machine-learning': Cpu,
  'data-science': Database,
  'data-analytics': BarChart2,
  'digital-marketing': TrendingUp,
  'content-writing': Feather,
  'video-editing': Video,
  'software-development': Terminal,
  'java-development': Coffee,
  'python-development': Binary,
  'cloud-computing': Cloud,
  'cybersecurity': Shield,
  'business-services': Briefcase,
  'photography': Camera,
  // Fallbacks by ID
  'cat-1': Code,
  'cat-2': Smartphone,
  'cat-3': Layout,
  'cat-4': Palette,
  'cat-5': Bot,
  'cat-6': Cpu,
  'cat-7': Database,
  'cat-8': BarChart2,
  'cat-9': TrendingUp,
  'cat-10': Feather,
  'cat-11': Video,
  'cat-12': Terminal,
  'cat-13': Coffee,
  'cat-14': Binary,
  'cat-15': Cloud,
  'cat-16': Shield,
  'cat-17': Briefcase,
  'cat-18': Camera
};

export default function Category3DCard({ category, index = 0 }) {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [transform, setTransform] = useState('');
  const [glare, setGlare] = useState({ opacity: 0, x: 50, y: 50 });

  const IconComponent = CATEGORY_ICONS[category.slug] || CATEGORY_ICONS[category.id] || Code;
  const projectCount = category.project_count !== undefined ? category.project_count : 1;

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    setIsHovered(true);
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -12;
    const rotateY = ((x - centerX) / centerX) * 12;

    setTransform(
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(20px) scale3d(1.03, 1.03, 1.03)`
    );
    setGlare({
      opacity: 0.24,
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTransform('');
    setGlare({ opacity: 0, x: 50, y: 50 });
  };

  return (
    <div
      className="animate-category-enter-3d h-full"
      style={{
        perspective: '1000px',
        animationDelay: `${Math.min(index * 45, 720)}ms`
      }}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: isHovered ? transform : undefined,
          animationDelay: `${(index % 6) * 0.45}s`,
          transition: isHovered
            ? 'transform 0.14s cubic-bezier(0.2, 0, 0, 1), box-shadow 0.2s ease'
            : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease',
          transformStyle: 'preserve-3d'
        }}
        className={`group relative rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] hover:border-[#A4002B] dark:hover:border-[#D5B1A0] p-6 shadow-md hover:shadow-2xl hover:shadow-[#A4002B]/20 dark:hover:shadow-[#A4002B]/30 cursor-pointer flex flex-col justify-between h-full ${
          isHovered ? '' : 'animate-category-float-3d'
        }`}
      >
        {/* 3D Ambient Rim Glow */}
        <div
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-[#A4002B]/20 via-transparent to-[#D5B1A0]/25"
          style={{ transform: 'translateZ(-6px)' }}
        />

        {/* 3D Specular Sheen Layer */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(213, 177, 160, 0.45), transparent 60%)`
          }}
        />

        <Link
          to={`/gigs?category=${category.slug}`}
          className="relative flex flex-col justify-between h-full"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div className="space-y-4" style={{ transformStyle: 'preserve-3d' }}>
            {/* Header: Elevated 3D Category Icon & Project Count Badge */}
            <div className="flex items-center justify-between" style={{ transformStyle: 'preserve-3d' }}>
              <div
                style={{ transform: 'translateZ(34px)' }}
                className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#A4002B] to-[#64001D] text-white flex items-center justify-center shadow-lg shadow-[#A4002B]/30 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300"
              >
                <IconComponent className="w-6 h-6 text-white" />
              </div>

              <span
                style={{ transform: 'translateZ(24px)' }}
                className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#FAF5F2] border border-[#E8DAD5] dark:border-[#64001D] group-hover:bg-[#A4002B] group-hover:text-white dark:group-hover:text-white transition-colors"
              >
                {projectCount} {projectCount === 1 ? 'Gig' : 'Gigs'}
              </span>
            </div>

            {/* Title & Description */}
            <div className="space-y-1.5 pt-1" style={{ transform: 'translateZ(20px)' }}>
              <h3 className="font-bold text-base sm:text-lg text-[#292126] dark:text-white group-hover:text-[#A4002B] dark:group-hover:text-[#D5B1A0] transition-colors leading-snug">
                {category.name}
              </h3>
              <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] line-clamp-2 leading-relaxed">
                {category.description}
              </p>
            </div>
          </div>

          {/* Footer: Explore link with 3D micro-interaction */}
          <div
            style={{ transform: 'translateZ(18px)' }}
            className="pt-4 mt-4 border-t border-[#E8DAD5]/70 dark:border-[#450014] flex items-center justify-between text-xs font-semibold text-[#A4002B] dark:text-[#D5B1A0] dark:group-hover:text-white transition-colors"
          >
            <span className="group-hover:underline">Explore Opportunities</span>
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform" />
          </div>
        </Link>
      </div>
    </div>
  );
}
