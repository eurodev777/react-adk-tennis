import React, { useEffect, useRef, useState } from 'react';
import type { CmsSponsor } from './adk-cms/useHomeContent';

interface SponsorMarqueeProps {
  sponsors: CmsSponsor[];
  title?: string;
}

/** Uma única logo por registro. A cópia do conjunto é usada apenas no loop de 2+ marcas. */
function SponsorLogo({ sponsor, duplicate = false }: {
  sponsor: CmsSponsor;
  duplicate?: boolean;
}) {
  const image = (
    <img
      src={sponsor.customSvgType}
      alt={duplicate ? '' : sponsor.name}
      draggable={false}
      className="block h-16 w-auto max-w-[220px] object-contain select-none"
    />
  );

  const commonClass = 'flex h-24 shrink-0 items-center justify-center';
  return sponsor.websiteUrl ? (
    <a
      className={commonClass}
      href={sponsor.websiteUrl}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={duplicate ? -1 : undefined}
      aria-hidden={duplicate ? true : undefined}
    >
      {image}
    </a>
  ) : (
    <span className={commonClass} aria-hidden={duplicate ? true : undefined}>
      {image}
    </span>
  );
}

export const SponsorMarquee: React.FC<SponsorMarqueeProps> = ({
  sponsors,
  title = 'Patrocinadores & Parcerias Oficiais',
}) => {
  const validSponsors = sponsors.filter(
    (s) => Boolean(s?.customSvgType?.trim())
  );
  const groupRef = useRef<HTMLDivElement | null>(null);
  const [duration, setDuration] = useState(20);

  // Mede a distância REAL percorrida, inclusive quando o painel adiciona marcas.
  // Aproximadamente 85 px/s: movimento perceptível e velocidade constante.
  useEffect(() => {
    if (validSponsors.length < 2 || !groupRef.current) return;
    const el = groupRef.current;
    const recalculate = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) setDuration(Math.max(12, width / 85));
    };
    recalculate();
    const observer = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(recalculate)
      : null;
    observer?.observe(el);
    window.addEventListener('resize', recalculate);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', recalculate);
    };
  }, [validSponsors.length]);

  if (validSponsors.length === 0) return null;

  return (
    <section
      id="sponsor-section"
      className="relative w-full overflow-hidden border-y border-zinc-800 bg-zinc-950 py-7"
    >
      <style>{`
        @keyframes adk-sponsor-one-moving {
          from { transform: translate3d(100vw, 0, 0); }
          to   { transform: translate3d(-100%, 0, 0); }
        }
        @keyframes adk-sponsor-many-moving {
          from { transform: translate3d(0, 0, 0); }
          to   { transform: translate3d(-50%, 0, 0); }
        }
      `}</style>

      <div className="relative z-10 mx-auto mb-4 flex max-w-7xl items-center px-4">
        <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400">
          <span className="h-2 w-2 rounded-full bg-adk-yellow" />
          {title}
        </h4>
      </div>

      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-zinc-950 to-transparent sm:w-32" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-zinc-950 to-transparent sm:w-32" />

      <div className="relative h-24 w-full overflow-hidden">
        {validSponsors.length === 1 ? (
          // UMA MARCA: uma única imagem, passando da direita para a esquerda.
          // Não há clones visíveis nem animação pausada por hover.
          <div
            className="absolute left-0 top-0 flex h-24 w-max items-center will-change-transform"
            style={{ animation: 'adk-sponsor-one-moving 14s linear infinite' }}
          >
            <SponsorLogo sponsor={validSponsors[0]} />
          </div>
        ) : (
          // DUAS OU MAIS: dois conjuntos idênticos. Cada conjunto ocupa NO
          // MÍNIMO a largura da tela, evitando quatro cópias paradas à vista.
          <div
            className="flex h-24 w-max items-center will-change-transform"
            style={{ animation: `adk-sponsor-many-moving ${duration}s linear infinite` }}
          >
            <div
              ref={groupRef}
              className="flex h-24 w-max min-w-[100vw] shrink-0 items-center justify-around gap-12 px-8"
            >
              {validSponsors.map((s, index) => (
                <SponsorLogo sponsor={s} key={`original-${s.id}-${index}`} />
              ))}
            </div>
            <div
              aria-hidden="true"
              className="flex h-24 w-max min-w-[100vw] shrink-0 items-center justify-around gap-12 px-8"
            >
              {validSponsors.map((s, index) => (
                <SponsorLogo sponsor={s} duplicate key={`duplicate-${s.id}-${index}`} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
