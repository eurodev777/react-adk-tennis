import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { PanInfo } from 'motion/react';
import { ChevronLeft, ChevronRight, MapPin, Calendar, ArrowUpRight } from 'lucide-react';
import type { CmsBanner, CmsActionType } from './adk-cms/useHomeContent';

interface BannerHeroProps {
  banners: CmsBanner[];
  onNavigateTab: (tabId: string) => void;
  onOpenUnit: (unitId: string) => void;
}
export const BannerHero: React.FC<BannerHeroProps> = ({ banners, onNavigateTab, onOpenUnit }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  useEffect(() => { setCurrentSlide(current => Math.min(current, Math.max(banners.length - 1, 0))); }, [banners.length]);
  useEffect(() => {
    if (banners.length < 2) return;
    const timer = setInterval(() => { setDirection(1); setCurrentSlide(prev => (prev + 1) % banners.length); }, 12000);
    return () => clearInterval(timer);
  }, [banners.length]);
  const next = () => { if (banners.length) { setDirection(1); setCurrentSlide(prev => (prev + 1) % banners.length); } };
  const prev = () => { if (banners.length) { setDirection(-1); setCurrentSlide(x => x === 0 ? banners.length - 1 : x - 1); } };
  const go = (type: CmsActionType, target: string) => {
    if (!target || type === 'none') return;
    if (type === 'tab' && target === 'noticias') window.open('https://www.instagram.com/adktennis/', '_blank', 'noopener,noreferrer');
    else if (type === 'tab') onNavigateTab(target);
    else if (type === 'unit') onOpenUnit(target);
    else if (type === 'url' && /^https?:\/\//i.test(target)) window.open(target, '_blank', 'noopener,noreferrer');
  };
  const dragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -70 || info.velocity.x < -500) next();
    else if (info.offset.x > 70 || info.velocity.x > 500) prev();
  };
  if (!banners.length) return null;
  const slide = banners[currentSlide] || banners[0];

  // Os IDs do banco identificam registros, não rotas de navegação.
  // O App passa o destino original explicitamente quando usa o fallback.
  const isConfigured = (type: CmsActionType, target: string) =>
    (type === 'tab' || type === 'unit' || type === 'url') && Boolean(target?.trim());
  const mainAction = isConfigured(slide.linkType, slide.linkTarget)
    ? { type: slide.linkType, target: slide.linkTarget }
    : { type: 'none' as CmsActionType, target: '' };
  const secondaryAction = isConfigured(slide.secondaryType, slide.secondaryTarget)
    ? { type: slide.secondaryType, target: slide.secondaryTarget }
    : { type: 'none' as CmsActionType, target: '' };
  const mainText = slide.linkText?.trim() || '';
  const secondaryText = slide.secondaryText?.trim() || '';
  return (
    <div className="relative h-[550px] md:h-[650px] w-full bg-zinc-950 overflow-hidden border-b border-zinc-900 touch-pan-y" id="adk-hero-slider">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div key={slide.id} custom={direction}
          variants={{ enter: (d: number) => ({ x: d > 0 ? '100%' : '-100%' }), center: { x: 0 }, exit: (d: number) => ({ x: d > 0 ? '-100%' : '100%' }) }}
          initial="enter" animate="center" exit="exit"
          transition={{ x: { type: 'spring', stiffness: 300, damping: 30, mass: 0.8 } }}
          drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={1} dragMomentum={false} onDragEnd={dragEnd}
          style={{ touchAction: 'pan-y' }} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" id={`slide-panel-${slide.id}`}>
          {slide.image && <img src={slide.image} alt={slide.title} draggable={false} className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.8] select-none pointer-events-none" />}
          <div className="absolute inset-0 z-20 flex items-end pb-16 md:pb-24 pointer-events-none">
            <div className="max-w-7xl mx-auto px-4 w-full text-left"><div className="max-w-3xl space-y-4">
              <div className="flex items-center space-x-2 flex-wrap gap-y-2">
                {slide.badge && <span className="bg-adk-yellow text-zinc-950 text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded">{slide.badge}</span>}
                {slide.date && <span className="flex items-center text-xs text-zinc-300 font-mono gap-1"><Calendar className="w-3.5 h-3.5 text-adk-yellow" />{slide.date}</span>}
                {slide.tag && <span className="flex items-center text-xs text-zinc-400 font-mono gap-1 border-l border-zinc-800 pl-2"><MapPin className="w-3.5 h-3.5 text-zinc-400" />{slide.tag}</span>}
              </div>
              <h1 className="text-4xl md:text-6xl font-black font-display text-white uppercase tracking-tighter leading-none">
                {slide.title.split('ADK TENNIS').map((part, i, arr) => <React.Fragment key={i}>{part}{i < arr.length - 1 && <span className="text-adk-yellow">ADK TENNIS</span>}</React.Fragment>)}
              </h1>
              {slide.subtitle && <h3 className="text-lg md:text-xl font-bold text-zinc-200 mt-2">{slide.subtitle}</h3>}
              {slide.description && <p className="text-sm md:text-base text-zinc-300 leading-relaxed max-w-2xl font-sans font-light">{slide.description}</p>}
              <div className="pt-3 flex flex-wrap gap-4 pointer-events-auto">
                {mainText && mainAction.type !== 'none' && <button type="button" onClick={() => go(mainAction.type, mainAction.target)}
                  className="group bg-adk-yellow text-zinc-950 font-black uppercase text-xs tracking-wider px-6 py-3 rounded flex items-center gap-2 hover:-translate-y-1 hover:shadow-lg transition-all cursor-pointer">{mainText}<ArrowUpRight className="w-4 h-4" /></button>}
                {secondaryText && secondaryAction.type !== 'none' && <button type="button" onClick={() => go(secondaryAction.type, secondaryAction.target)}
                  className="text-white hover:text-adk-yellow border border-zinc-700 hover:border-adk-yellow font-black uppercase text-xs tracking-wider px-6 py-3 rounded transition-colors cursor-pointer">{secondaryText}</button>}
              </div>
            </div></div>
          </div>
        </motion.div>
      </AnimatePresence>
      {banners.length > 1 && <>
        <div className="absolute right-6 bottom-8 z-30 flex items-center space-x-2" id="slider-nav-arrows">
          <button type="button" onClick={prev} className="p-3 rounded-full bg-zinc-900/80 hover:bg-adk-yellow text-white hover:text-zinc-950 border border-zinc-800 transition-all" aria-label="Banner anterior"><ChevronLeft className="w-5 h-5" /></button>
          <button type="button" onClick={next} className="p-3 rounded-full bg-zinc-900/80 hover:bg-adk-yellow text-white hover:text-zinc-950 border border-zinc-800 transition-all" aria-label="Próximo banner"><ChevronRight className="w-5 h-5" /></button>
        </div>
        <div className="absolute left-6 bottom-8 z-30 flex items-center space-x-2" id="slider-nav-dots">
          {banners.map((_, index) => <button type="button" key={index} onClick={() => { setDirection(index > currentSlide ? 1 : -1); setCurrentSlide(index); }}
            className={`h-2.5 rounded-full transition-all duration-500 ${index === currentSlide ? 'w-10 bg-adk-yellow' : 'w-2.5 bg-zinc-700 hover:bg-zinc-500'}`} aria-label={`Ir para banner ${index+1}`} />)}
        </div>
      </>}
    </div>
  );
};
