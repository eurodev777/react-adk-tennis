import { useEffect, useState } from 'react';

/** O endpoint precisa ser o endereço real do api.php publicado. */
export const ADK_HOME_API = './api.php';

export type CmsActionType = 'tab' | 'unit' | 'url' | 'none';
export interface CmsBanner {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  badge: string;
  date: string;
  tag: string;
  linkText: string;
  linkType: CmsActionType;
  linkTarget: string;
  secondaryText: string;
  secondaryType: CmsActionType;
  secondaryTarget: string;
}
export interface CmsSponsor {
  id: number;
  name: string;
  customSvgType: string; // Compatível com o prop utilizado pelo componente antigo.
  websiteUrl: string;
}
export interface CmsStat {
  key: string;
  value: string;
  label: string;
  subtitle: string;
  icon: string;
}
export interface CmsHome {
  banners: CmsBanner[];
  sponsors: CmsSponsor[];
  stats: CmsStat[];
  settings: {
    titulo_patrocinadores?: string;
    titulo_indicadores?: string;
    subtitulo_indicadores?: string;
  };
}
export function useHomeContent(apiUrl: string = ADK_HOME_API) {
  const [data, setData] = useState<CmsHome | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetch(`${apiUrl}${apiUrl.includes('?') ? '&' : '?'}action=home_public`, { signal: controller.signal })
      .then(async response => {
        const json = await response.json();
        if (!response.ok || !json.sucesso) throw new Error(json.erro || 'Falha ao buscar dados da home');
        return json.data as CmsHome;
      })
      .then(setData)
      .catch(err => { if (err.name !== 'AbortError') setError(err.message || 'Erro na API'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [apiUrl]);
  return { data, loading, error };
}
