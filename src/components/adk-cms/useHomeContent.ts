import { useEffect, useState } from 'react';

/**
 * Endpoint público ÚNICO do CMS da HOME.
 * URL absoluta para que localhost:3000 nunca tente executar PHP localmente.
 * ATENÇÃO: o arquivo PHP deve existir neste endereço em produção.
 * Não altera leads, vagas ou newsletter.
 */
export const ADK_HOME_API = 'https://adktennis.com.br/apiredeadk/home/listar';
export type CmsActionType = 'tab' | 'unit' | 'url' | 'none';
export interface CmsBanner {
  id: number; title: string; subtitle: string; description: string; image: string;
  badge: string; date: string; tag: string;
  linkText: string; linkType: CmsActionType; linkTarget: string;
  secondaryText: string; secondaryType: CmsActionType; secondaryTarget: string;
}
export interface CmsSponsor { id: number; name: string; customSvgType: string; websiteUrl: string; }
export interface CmsStat { key: string; value: string; label: string; subtitle: string; icon: string; }
export interface CmsAboutPillar { title: string; description: string; }
export interface CmsAbout {
  eyebrow: string; title: string; description: string; image: string;
  programsButton: string; unitsButton: string;
  philosophyEyebrow: string; philosophyTitle: string;
  pillars: CmsAboutPillar[]; unitsTitle: string; unitsDescription: string;
}
export interface CmsHome {
  banners: CmsBanner[]; sponsors: CmsSponsor[]; stats: CmsStat[]; about: CmsAbout | null;
  settings: { titulo_patrocinadores?: string; titulo_indicadores?: string; subtitulo_indicadores?: string };
}
export interface CmsStatus {
  endpoint: string; source: 'api' | 'fallback'; httpStatus: number | null;
  updatedAt: string | null; totalBanners: number; totalSponsors: number; totalStats: number;
  version: string;
}
const string = (v: unknown) => v == null ? '' : String(v);
const object = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};
const field = (o: Record<string, unknown>, ...names: string[]): string => {
  for (const name of names) if (o[name] !== undefined && o[name] !== null) return string(o[name]);
  return '';
};
const typeOfAction = (v: unknown): CmsActionType =>
  v === 'tab' || v === 'unit' || v === 'url' ? v : 'none';
function imageUrl(value: unknown, endpoint: string): string {
  const str = string(value).trim();
  if (!str) return '';
  if (/^(https?:)?\/\//i.test(str) || /^(data:|blob:)/i.test(str)) return str;
  try {
    // 'uploads/...' é relativo ao diretório da API; '/...' é relativo ao domínio da API
    return new URL(str, str.startsWith('/') ? endpoint : new URL('.', endpoint)).href;
  } catch { return str; }
}
/** Aceita formato público ({sucesso:true,data:{...}}) e aliases das tabelas. */
export function normalizarHomeCMS(json: unknown, endpoint: string): CmsHome {
  const root = object(json);
  if (root.sucesso === false) throw new Error(field(root, 'erro', 'mensagem') || 'API retornou erro');
  const data = root.data && typeof root.data === 'object' ? object(root.data) : root;
  if (!Array.isArray(data.banners) && !Array.isArray(data.sponsors) &&
      !Array.isArray(data.patrocinadores) && !Array.isArray(data.stats) && !Array.isArray(data.indicadores)) {
    throw new Error('Resposta JSON não contém banners, sponsors ou stats. Confira a instalação da API.');
  }
  const banners = (Array.isArray(data.banners) ? data.banners : []).map((b, index): CmsBanner => {
    const row = object(b);
    return {
      id: Number(row.id) || index + 1,
      title: field(row, 'title', 'titulo'), subtitle: field(row, 'subtitle', 'subtitulo'),
      description: field(row, 'description', 'descricao'),
      image: imageUrl(field(row, 'image', 'imagem'), endpoint),
      badge: field(row, 'badge'), date: field(row, 'date', 'data_texto'), tag: field(row, 'tag'),
      linkText: field(row, 'linkText', 'botao_1_texto'),
      linkType: typeOfAction(row.linkType ?? row.botao_1_tipo),
      linkTarget: field(row, 'linkTarget', 'botao_1_destino'),
      secondaryText: field(row, 'secondaryText', 'botao_2_texto'),
      secondaryType: typeOfAction(row.secondaryType ?? row.botao_2_tipo),
      secondaryTarget: field(row, 'secondaryTarget', 'botao_2_destino'),
    };
  });
  const rawSponsors = Array.isArray(data.sponsors) ? data.sponsors :
    Array.isArray(data.patrocinadores) ? data.patrocinadores : [];
  const sponsors = rawSponsors.map((s, index): CmsSponsor => {
    const row = object(s);
    return { id: Number(row.id) || index + 1, name: field(row, 'name', 'nome'),
      customSvgType: imageUrl(field(row, 'customSvgType', 'logotipo'), endpoint),
      websiteUrl: field(row, 'websiteUrl', 'url_site') };
  });
  const rawStats = Array.isArray(data.stats) ? data.stats :
    Array.isArray(data.indicadores) ? data.indicadores : [];
  const stats = rawStats.map((s): CmsStat => {
    const row = object(s);
    return { key: field(row, 'key', 'chave').trim().toLowerCase(),
      value: field(row, 'value', 'valor'), label: field(row, 'label', 'titulo'),
      subtitle: field(row, 'subtitle', 'complemento'),
      icon: imageUrl(field(row, 'icon', 'icone'), endpoint) };
  }).filter(item => !!item.key);
  const settings = object(data.settings ?? data.configuracoes);
  // Compatível com API antiga, que ainda não possui a chave "about".
  const aboutRow = data.about && typeof data.about === 'object' ? object(data.about) : null;
  const rawPillars = aboutRow && Array.isArray(aboutRow.pillars) ? aboutRow.pillars : [];
  const about: CmsAbout | null = aboutRow ? {
    eyebrow: field(aboutRow, 'eyebrow', 'chamada'),
    title: field(aboutRow, 'title', 'titulo'),
    description: field(aboutRow, 'description', 'descricao'),
    image: imageUrl(field(aboutRow, 'image', 'imagem'), endpoint),
    programsButton: field(aboutRow, 'programsButton', 'botao_1_texto'),
    unitsButton: field(aboutRow, 'unitsButton', 'botao_2_texto'),
    philosophyEyebrow: field(aboutRow, 'philosophyEyebrow', 'filosofia_chamada'),
    philosophyTitle: field(aboutRow, 'philosophyTitle', 'filosofia_titulo'),
    pillars: rawPillars.map(row => {
      const p = object(row);
      return { title: field(p, 'title', 'titulo', 'label'),
        description: field(p, 'description', 'descricao', 'desc') };
    }),
    unitsTitle: field(aboutRow, 'unitsTitle', 'unidades_titulo'),
    unitsDescription: field(aboutRow, 'unitsDescription', 'unidades_descricao'),
  } : null;
  return { banners, sponsors, stats, about, settings: {
    titulo_patrocinadores: string(settings.titulo_patrocinadores),
    titulo_indicadores: string(settings.titulo_indicadores),
    subtitulo_indicadores: string(settings.subtitulo_indicadores),
  }};
}

function endpoints(path: string): string[] {
  // A origem do React em desenvolvimento é localhost:3000.
  // Não faça tentativas de /apiredeadk/... no localhost: isso sempre gerará 404.
  const url = new URL(path, ADK_HOME_API);
  if (/^\/apiredeadk\/home\/?$/.test(url.pathname)) return [ADK_HOME_API];
  return [url.href];
}

export function useHomeContent(apiUrl: string = ADK_HOME_API) {
  const [data, setData] = useState<CmsHome | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<CmsStatus>({ endpoint: apiUrl, source: 'fallback',
    httpStatus: null, updatedAt: null, totalBanners: 0, totalSponsors: 0,
    totalStats: 0, version: 'adk-home-cms-2026-11-24' });

  useEffect(() => {
    let alive = true;
    let currentController: AbortController | null = null;
    const refresh = async () => {
      currentController?.abort();
      const controller = new AbortController();
      currentController = controller;
      const failures: string[] = [];
      try {
        for (const endpoint of endpoints(apiUrl)) {
          if (controller.signal.aborted) return;
          try {
            const url = new URL(endpoint);
            // A URL de fallback /api.php exige action; a rota amigável já inclui a ação via Apache.
            if (url.pathname.endsWith('/api.php')) url.searchParams.set('action', 'home_public');
            url.searchParams.set('_cms', String(Date.now()));
            const response = await fetch(url.href, { method: 'GET', cache: 'no-store',
              credentials: 'omit', headers: { Accept: 'application/json' }, signal: controller.signal });
            if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
            const body = await response.text();
            let parsedRaw: unknown;
            try { parsedRaw = JSON.parse(body); }
            catch { throw new Error('Resposta não é JSON: ' + body.slice(0, 90).replace(/\s+/g, ' ')); }
            const parsed = normalizarHomeCMS(parsedRaw, url.href);
            if (!alive || controller.signal.aborted) return;
            setData(parsed);
            setError(null);
            setStatus({ endpoint: url.href, source: 'api', httpStatus: response.status,
              updatedAt: new Date().toLocaleString('pt-BR'),
              totalBanners: parsed.banners.length, totalSponsors: parsed.sponsors.length,
              totalStats: parsed.stats.length, version: 'adk-home-cms-2026-11-24' });
            return;
          } catch (e) {
            if (controller.signal.aborted) return;
            failures.push(`${endpoint} → ${e instanceof Error ? e.message : String(e)}`);
          }
        }
        if (alive && !controller.signal.aborted) {
          // Falha temporária não remove conteúdo atualizado que foi carregado antes.
          setError(failures.join(' | '));
          console.error('[ADK HOME CMS] Falha ao receber dados do painel:', failures.join(' | '));
          setStatus(previous => previous.source === 'api' ? previous : {
            ...previous, endpoint: endpoints(apiUrl).join(' ou '), source: 'fallback' });
        }
      } finally {
        if (alive && !controller.signal.aborted) setLoading(false);
      }
    };
    const onFocus = () => { void refresh(); };
    const onVisible = () => { if (document.visibilityState === 'visible') void refresh(); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 60000);
    void refresh();
    return () => {
      alive = false; currentController?.abort();
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(interval);
    };
  }, [apiUrl]);
  return { data, loading, error, status };
}
