export const TERMO_CIENCIA_STORAGE_KEY = 'eureka_termo_ciencia_aceite_v1';
export const TERMO_CIENCIA_VERSAO = '1.0';

export const TEXTO_TERMO_CIENCIA =
  'Estou ciente de que o EUREKA é uma ferramenta de apoio à aprendizagem e que suas funcionalidades, incluindo as respostas geradas por Inteligência Artificial, podem apresentar erros ou imprecisões. Compreendo que devo verificar as informações fornecidas e consultar referências confiáveis sempre que necessário. Declaro estar ciente de que a plataforma utiliza recursos de Inteligência Artificial em seu desenvolvimento e em determinadas funcionalidades, bem como das condições estabelecidas em sua política de privacidade e tratamento de dados.';

export const TEXTO_AVISO_TUTOR =
  'Os modelos de Inteligência Artificial podem cometer erros. Verifique os resultados e consulte referências confiáveis.';

export const TEXTO_TRANSPARENCIA_IA =
  'O EUREKA foi desenvolvido com apoio de ferramentas de Inteligência Artificial generativa. Embora os conteúdos, funcionalidades e resultados tenham sido elaborados, revisados e verificados durante seu desenvolvimento, a plataforma pode apresentar erros ou imprecisões. Recomenda-se conferir as informações e os resultados com materiais técnicos e referências confiáveis.';

export interface RegistroAceiteTermo {
  aceito: boolean;
  versao: string;
  dataAceiteIso: string;
}

export function obterRegistroAceiteTermo(): RegistroAceiteTermo | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(TERMO_CIENCIA_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RegistroAceiteTermo>;
    if (
      parsed &&
      parsed.aceito === true &&
      parsed.versao === TERMO_CIENCIA_VERSAO &&
      typeof parsed.dataAceiteIso === 'string' &&
      !Number.isNaN(Date.parse(parsed.dataAceiteIso))
    ) {
      return {
        aceito: true,
        versao: parsed.versao,
        dataAceiteIso: parsed.dataAceiteIso,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function usuarioAceitouTermo(): boolean {
  return obterRegistroAceiteTermo() !== null;
}

export function registrarAceiteTermo(): RegistroAceiteTermo {
  const registro: RegistroAceiteTermo = {
    aceito: true,
    versao: TERMO_CIENCIA_VERSAO,
    dataAceiteIso: new Date().toISOString(),
  };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(TERMO_CIENCIA_STORAGE_KEY, JSON.stringify(registro));
    }
  } catch (err) {
    console.error('Erro ao registrar aceite do termo de ciência:', err);
  }
  return registro;
}
