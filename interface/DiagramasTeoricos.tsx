import React from 'react';
import { MathTex } from '../src/components/ui/MathTex';

interface DiagramaFrameProps {
  numero: string;
  titulo: React.ReactNode;
  legenda: React.ReactNode;
  children: React.ReactNode;
  hideNumber?: boolean;
}

const SVG_FONT = 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif';

const SvgSub: React.FC<{
  main: string;
  sub: string;
  after?: string;
}> = ({ main, sub, after }) => (
  <>
    {main}
    <tspan baselineShift="sub" fontSize="72%">
      {sub}
    </tspan>
    {after}
  </>
);

const DiagramaFrame: React.FC<DiagramaFrameProps> = ({
  numero,
  titulo,
  legenda,
  children,
  hideNumber,
}) => (
  <figure className="my-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/95 p-3 shadow-xs overflow-hidden">
    <div className="flex items-baseline justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
      <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
        {!hideNumber && <span className="text-blue-600 dark:text-blue-400 mr-1.5">{numero}.</span>}
        {titulo}
      </div>
      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0">
        Esquema Técnico (SI)
      </span>
    </div>
    <div className="w-full overflow-hidden rounded-lg bg-slate-50/70 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800/80 p-2">
      {children}
    </div>
    <figcaption className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
      {legenda}
    </figcaption>
  </figure>
);

export const DiagramaPropriedadesFluidos: React.FC = () => (
  <DiagramaFrame
    numero="Figura 1"
    titulo={
      <>
        Propriedades Fundamentais dos Fluidos: Massa Específica (<MathTex tex="\rho" />), Peso Específico (<MathTex tex="\gamma" />) e Pressão (<MathTex tex="p" />)
      </>
    }
    legenda={
      <>
        <strong>Convenção:</strong> <MathTex tex="\rho = m / V" /> (kg/m³),{' '}
        <MathTex tex="\gamma = \rho \cdot g" /> (N/m³) e{' '}
        <MathTex tex="p = F_{\perp} / A" /> (Pa = N/m²). A pressão hidrostática atua sempre perpendicularmente à superfície.
      </>
    }
  >
    <svg
      viewBox="0 0 680 225"
      className="w-full h-auto text-slate-700 dark:text-slate-200"
      style={{ fontFamily: SVG_FONT }}
      role="img"
      aria-label="Esquema comparando massa específica, peso específico e pressão normal sobre uma área"
    >
      <defs>
        <marker id="arr-red-prop" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#dc2626" />
        </marker>
        <marker id="arr-blue-prop" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#0284c7" />
        </marker>
      </defs>

      {/* Painel Esquerdo: Massa e Peso Específico */}
      <rect x="14" y="14" width="310" height="196" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.14" />
      <text x="28" y="36" fontSize="12" fontWeight="700" fill="currentColor">
        1. Massa e Peso Específico (Volume V)
      </text>

      {/* Cubo 3D isométrico */}
      <polygon points="84,78 154,78 154,148 84,148" fill="#0ea5e9" fillOpacity="0.20" stroke="#0284c7" strokeWidth="1.8" />
      <polygon points="84,78 108,58 178,58 154,78" fill="#38bdf8" fillOpacity="0.30" stroke="#0284c7" strokeWidth="1.6" />
      <polygon points="154,78 178,58 178,128 154,148" fill="#0284c7" fillOpacity="0.26" stroke="#0284c7" strokeWidth="1.6" />
      <text x="119" y="116" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0369a1">
        V = 1 m³
      </text>

      {/* Vetor Peso W */}
      <circle cx="119" cy="126" r="3" fill="#dc2626" />
      <line x1="119" y1="126" x2="119" y2="188" stroke="#dc2626" strokeWidth="2.4" markerEnd="url(#arr-red-prop)" />
      <text x="128" y="185" fontSize="11.5" fontWeight="700" fill="#dc2626">
        W = m·g = γ·V
      </text>

      {/* Equações painel esquerdo */}
      <text x="198" y="88" fontSize="12" fontWeight="700" fill="currentColor">
        ρ = m / V
      </text>
      <text x="198" y="104" fontSize="10.5" fill="currentColor" opacity="0.75">
        [kg/m³]
      </text>
      <text x="198" y="138" fontSize="12" fontWeight="700" fill="#dc2626">
        γ = ρ · g
      </text>
      <text x="198" y="154" fontSize="10.5" fill="currentColor" opacity="0.75">
        [N/m³]
      </text>

      {/* Painel Direito: Pressão Normal */}
      <rect x="342" y="14" width="324" height="196" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.14" />
      <text x="356" y="36" fontSize="12" fontWeight="700" fill="currentColor">
        2. Pressão sobre Elemento de Área A
      </text>

      {/* Superfície de área A */}
      <polygon points="405,144 555,144 578,122 428,122" fill="#0ea5e9" fillOpacity="0.24" stroke="#0284c7" strokeWidth="1.8" />
      <text x="490" y="164" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="currentColor">
        Área A [m²]
      </text>

      {/* Vetores normais distribuídos */}
      {[432, 462, 492, 522, 550].map((x) => (
        <line
          key={x}
          x1={x}
          y1="68"
          x2={x}
          y2="128"
          stroke="#0284c7"
          strokeWidth="2"
          markerEnd="url(#arr-blue-prop)"
        />
      ))}
      <line x1="432" y1="68" x2="550" y2="68" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="491" y="57" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0284c7">
        <SvgSub main="Força Normal F" sub="⊥" after=" [N]" />
      </text>

      <rect x="404" y="175" width="176" height="24" rx="6" fill="#0284c7" fillOpacity="0.12" />
      <text x="492" y="191" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0284c7">
        <SvgSub main="p = F" sub="⊥" after=" / A [Pa = N/m²]" />
      </text>
    </svg>
  </DiagramaFrame>
);

export const DiagramaLeiDeStevin: React.FC = () => (
  <DiagramaFrame
    numero="Figura 2"
    titulo="Lei de Stevin, Variação Linear da Pressão com a Profundidade e Paradoxo Hidrostático"
    legenda={
      <>
        <strong>Interpretação:</strong> A pressão manométrica cresce linearmente com <MathTex tex="h" /> (<MathTex tex="p = \gamma \cdot h" />), sendo igual em qualquer recipiente na mesma profundidade horizontal <MathTex tex="h" />, independentemente do formato ou volume total (<MathTex tex="p_A = p_B = p_C = \gamma \cdot h" />).
      </>
    }
  >
    <svg
      viewBox="0 0 700 264"
      className="w-full h-auto text-slate-700 dark:text-slate-200"
      style={{ fontFamily: SVG_FONT }}
      role="img"
      aria-label="Diagrama da Lei de Stevin mostrando acréscimo linear da pressão com a profundidade e vasos comunicantes com diferentes formatos"
    >
      <defs>
        <marker id="arr-blue-stevin" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#0284c7" />
        </marker>
        <marker id="arr-red-stevin" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#dc2626" />
        </marker>
        <linearGradient id="water-grad-stevin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.40" />
        </linearGradient>
      </defs>

      {/* Painel Esquerdo: Lei de Stevin + Perfil Triangular */}
      <rect x="14" y="14" width="332" height="236" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.14" />

      {/* Coluna de fluido */}
      <rect x="46" y="48" width="162" height="154" fill="url(#water-grad-stevin)" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.8" />
      {/* Superfície livre NA */}
      <line x1="34" y1="48" x2="336" y2="48" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" />
      <polygon points="56,40 64,40 60,48" fill="#0284c7" />
      <text x="69" y="40" fontSize="11" fontWeight="700" fill="#0284c7">
        <SvgSub main="NA (P" sub="atm" after=")" />
      </text>

      {/* Pontos P1 e P2 com linhas de projeção horizontais */}
      <circle cx="96" cy="96" r="4" fill="#0284c7" />
      <text x="86" y="100" textAnchor="end" fontSize="11" fontWeight="700" fill="currentColor">
        <SvgSub main="P" sub="1" />
      </text>
      <line x1="96" y1="96" x2="162" y2="96" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 2" />

      <circle cx="96" cy="170" r="4" fill="#0369a1" />
      <text x="86" y="174" textAnchor="end" fontSize="11" fontWeight="700" fill="currentColor">
        <SvgSub main="P" sub="2" />
      </text>
      <line x1="96" y1="170" x2="188" y2="170" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 2" />

      {/* Diferença de cota Δh */}
      <line x1="126" y1="96" x2="126" y2="166" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="3 2" markerEnd="url(#arr-red-stevin)" />
      <text x="131" y="136" fontSize="10.5" fontWeight="700" fill="#dc2626">Δh</text>

      {/* Cotas h1 e h2 */}
      <line x1="158" y1="48" x2="158" y2="96" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.1" strokeDasharray="3 2" />
      <line x1="154" y1="96" x2="162" y2="96" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.1" />
      <text x="163" y="75" fontSize="10.5" fontWeight="600" fill="currentColor">
        <SvgSub main="h" sub="1" />
      </text>

      <line x1="184" y1="48" x2="184" y2="170" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.1" strokeDasharray="3 2" />
      <line x1="180" y1="170" x2="188" y2="170" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.1" />
      <text x="189" y="114" fontSize="10.5" fontWeight="600" fill="currentColor">
        <SvgSub main="h" sub="2" />
      </text>

      {/* Diagrama triangular de pressões */}
      <polygon points="232,48 232,202 326,202" fill="#0ea5e9" fillOpacity="0.20" stroke="#0284c7" strokeWidth="1.8" />
      {[78, 109, 140, 171, 202].map((y) => {
        const xEnd = 232 + (94 * (y - 48)) / 154;
        return (
          <line
            key={y}
            x1="232"
            y1={y}
            x2={xEnd - 2}
            y2={y}
            stroke="#0284c7"
            strokeWidth="1.7"
            markerEnd="url(#arr-blue-stevin)"
          />
        );
      })}
      <text x="279" y="222" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0284c7">
        p(h) = γ · h
      </text>
      <text x="127" y="222" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
        <SvgSub main="P" sub="2" after=" − " />
        <SvgSub main="P" sub="1" after=" = γ · Δh" />
      </text>
      <text x="180" y="240" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.72">
        Distribuição hidrostática linear com a profundidade
      </text>

      {/* Painel Direito: Paradoxo Hidrostático */}
      <rect x="360" y="14" width="326" height="236" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.14" />
      <text x="523" y="36" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="currentColor">
        Paradoxo Hidrostático (mesma cota h)
      </text>

      {/* Recipiente A: Cilíndrico */}
      <polygon points="384,66 434,66 434,180 384,180" fill="url(#water-grad-stevin)" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />
      {/* Recipiente B: Cônico divergente */}
      <polygon points="464,66 558,66 534,180 488,180" fill="url(#water-grad-stevin)" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />
      {/* Recipiente C: Inclinado estreito */}
      <polygon points="602,66 638,66 614,180 578,180" fill="url(#water-grad-stevin)" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" />

      {/* Nível comum e cota de fundo */}
      <line x1="374" y1="66" x2="664" y2="66" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="5 3" />
      <line x1="374" y1="180" x2="664" y2="180" stroke="#0369a1" strokeWidth="1.6" strokeDasharray="4 3" />

      {/* Cota h */}
      <line x1="654" y1="66" x2="654" y2="180" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" />
      <line x1="649" y1="66" x2="659" y2="66" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" />
      <line x1="649" y1="180" x2="659" y2="180" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" />
      <text x="663" y="127" fontSize="11" fontWeight="700" fill="currentColor">h</text>

      {/* Pontos na base */}
      <circle cx="409" cy="180" r="3" fill="#0284c7" />
      <circle cx="511" cy="180" r="3" fill="#0284c7" />
      <circle cx="596" cy="180" r="3" fill="#0284c7" />

      <text x="409" y="198" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0284c7">
        <SvgSub main="p" sub="A" />
      </text>
      <text x="511" y="198" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0284c7">
        <SvgSub main="p" sub="B" />
      </text>
      <text x="596" y="198" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0284c7">
        <SvgSub main="p" sub="C" />
      </text>

      <rect x="423" y="212" width="200" height="24" rx="6" fill="#0284c7" fillOpacity="0.11" />
      <text x="523" y="228" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0284c7">
        <SvgSub main="p" sub="A" after=" = " />
        <SvgSub main="p" sub="B" after=" = " />
        <SvgSub main="p" sub="C" after=" = γ · h" />
      </text>
    </svg>
  </DiagramaFrame>
);

export const DiagramaEmpuxoArquimedes: React.FC<{ hideNumber?: boolean }> = ({ hideNumber }) => (
  <DiagramaFrame
    numero="Figura 3"
    hideNumber={hideNumber}
    titulo={
      <>
        Origem Hidrostática do Empuxo (<MathTex tex="E" />) e Volume de Fluido Deslocado (<MathTex tex="V_{\text{sub}}" />)
      </>
    }
    legenda={
      <>
        <strong>Princípio de Arquimedes:</strong> Como a pressão inferior (<MathTex tex="p_2 = \gamma \cdot h_2" />) supera a superior (<MathTex tex="p_1 = \gamma \cdot h_1" />), a resultante vertical das pressões origina o empuxo <MathTex tex="E = \gamma_f \cdot V_{\text{sub}}" />, igual ao peso do fluido deslocado.
      </>
    }
  >
    <svg
      viewBox="0 0 700 256"
      className="w-full h-auto text-slate-700 dark:text-slate-200"
      style={{ fontFamily: SVG_FONT }}
      role="img"
      aria-label="Diagrama mostrando corpo submerso, pressões maiores na face inferior e vetores Empuxo e Peso"
    >
      <defs>
        <marker id="arr-green-arq" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#059669" />
        </marker>
        <marker id="arr-red-arq" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#dc2626" />
        </marker>
        <marker id="arr-cyan-arq" markerWidth="6.5" markerHeight="6.5" refX="5.5" refY="3.25" orient="auto">
          <path d="M0,0 L6.5,3.25 L0,6.5 Z" fill="#0284c7" />
        </marker>
      </defs>

      {/* Tanque esquerdo: Origem das pressões */}
      <rect x="24" y="44" width="298" height="184" rx="8" fill="#0ea5e9" fillOpacity="0.17" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.8" />
      <line x1="18" y1="44" x2="328" y2="44" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" />
      <polygon points="44,36 52,36 48,44" fill="#0284c7" />
      <text x="58" y="36" fontSize="11" fontWeight="700" fill="#0284c7">
        <SvgSub main="NA (Fluido ρ" sub="f" after=")" />
      </text>

      {/* Cotas h1 e h2 à esquerda */}
      <line x1="56" y1="44" x2="56" y2="96" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.1" strokeDasharray="3 2" />
      <line x1="56" y1="96" x2="128" y2="96" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 2" />
      <text x="41" y="74" fontSize="10" fontWeight="600" fill="currentColor">
        <SvgSub main="h" sub="1" />
      </text>

      <line x1="80" y1="44" x2="80" y2="162" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.1" strokeDasharray="3 2" />
      <line x1="80" y1="162" x2="128" y2="162" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 2" />
      <text x="64" y="130" fontSize="10" fontWeight="600" fill="currentColor">
        <SvgSub main="h" sub="2" />
      </text>

      {/* Corpo submerso */}
      <rect x="128" y="96" width="114" height="66" rx="4" fill="#64748b" fillOpacity="0.32" stroke="currentColor" strokeWidth="2" />
      <text x="185" y="128" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
        <SvgSub main="V" sub="sub" />
      </text>
      <text x="185" y="143" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.78">
        vol. deslocado
      </text>

      {/* Pressões em cima (menores) */}
      {[143, 171, 199, 227].map((x) => (
        <line key={`top-${x}`} x1={x} y1="70" x2={x} y2="92" stroke="#0284c7" strokeWidth="1.7" markerEnd="url(#arr-cyan-arq)" />
      ))}
      <text x="185" y="63" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0284c7">
        <SvgSub main="p" sub="1" after=" = γ · " />
        <SvgSub main="h" sub="1" />
      </text>

      {/* Pressões em baixo (maiores) */}
      {[143, 171, 199, 227].map((x) => (
        <line key={`bot-${x}`} x1={x} y1="202" x2={x} y2="165" stroke="#0284c7" strokeWidth="2.1" markerEnd="url(#arr-cyan-arq)" />
      ))}
      <text x="185" y="218" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0284c7">
        <SvgSub main="p" sub="2" after=" = γ · " />
        <SvgSub main="h" sub="2" after=" > " />
        <SvgSub main="p" sub="1" />
      </text>

      {/* Pressões laterais (equilibradas) */}
      <line x1="98" y1="129" x2="124" y2="129" stroke="#0284c7" strokeWidth="1.6" markerEnd="url(#arr-cyan-arq)" />
      <line x1="272" y1="129" x2="246" y2="129" stroke="#0284c7" strokeWidth="1.6" markerEnd="url(#arr-cyan-arq)" />

      {/* Painel Direito: Diagrama de Forças Verticais (DCL) */}
      <rect x="342" y="16" width="342" height="224" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.14" />
      <text x="513" y="36" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="currentColor">
        Diagrama de Forças Verticais (DCL)
      </text>

      {/* Eixo vertical de ação colinear */}
      <line x1="418" y1="48" x2="418" y2="214" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.1" strokeDasharray="3 3" />

      <rect x="376" y="98" width="84" height="60" rx="6" fill="#059669" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="418" cy="128" r="3.8" fill="currentColor" />

      {/* Vetor Empuxo para cima */}
      <line x1="418" y1="122" x2="418" y2="52" stroke="#059669" strokeWidth="2.8" markerEnd="url(#arr-green-arq)" />
      <text x="430" y="64" fontSize="11.5" fontWeight="700" fill="#059669">
        <SvgSub main="E = γ" sub="f" after=" · " />
        <SvgSub main="V" sub="sub" />
      </text>

      {/* Vetor Peso para baixo */}
      <line x1="418" y1="134" x2="418" y2="206" stroke="#dc2626" strokeWidth="2.8" markerEnd="url(#arr-red-arq)" />
      <text x="430" y="200" fontSize="11.5" fontWeight="700" fill="#dc2626">
        P = m · g
      </text>

      {/* Bloco de Peso Aparente e Volume Deslocado */}
      <rect x="492" y="88" width="178" height="82" rx="8" fill="#0284c7" fillOpacity="0.06" stroke="currentColor" strokeOpacity="0.14" />
      <text x="504" y="108" fontSize="10.8" fontWeight="700" fill="currentColor">
        Peso Aparente:
      </text>
      <text x="504" y="128" fontSize="11.5" fontWeight="700" fill="#0284c7">
        <SvgSub main="P" sub="ap" after=" = máx(0, P − E)" />
      </text>
      <text x="504" y="150" fontSize="10.2" fill="currentColor" opacity="0.82">
        <SvgSub main="V" sub="sub" after=" = volume deslocado" />
      </text>
    </svg>
  </DiagramaFrame>
);

export const DiagramaRegimesArquimedes: React.FC = () => (
  <DiagramaFrame
    numero="Figura 4"
    titulo="Regimes de Flutuabilidade segundo o Princípio de Arquimedes"
    legenda={
      <>
        <strong>Comparação:</strong> Quando <MathTex tex="\rho_{\text{corpo}} < \rho_{\text{fluido}}" />, o corpo emerge até que <MathTex tex="E = P" />; em <MathTex tex="\rho_{\text{corpo}} = \rho_{\text{fluido}}" />, permanece em equilíbrio neutro submerso; quando <MathTex tex="\rho_{\text{corpo}} > \rho_{\text{fluido}}" />, afunda (<MathTex tex="P > E" />) com reação normal <MathTex tex="N = P - E" />.
      </>
    }
  >
    <svg
      viewBox="0 0 680 228"
      className="w-full h-auto text-slate-700 dark:text-slate-200"
      style={{ fontFamily: SVG_FONT }}
      role="img"
      aria-label="Três tanques comparando flutuação, equilíbrio neutro e afundamento"
    >
      <defs>
        <marker id="arr-g-reg" markerWidth="6.5" markerHeight="6.5" refX="5.5" refY="3.25" orient="auto">
          <path d="M0,0 L6.5,3.25 L0,6.5 Z" fill="#059669" />
        </marker>
        <marker id="arr-r-reg" markerWidth="6.5" markerHeight="6.5" refX="5.5" refY="3.25" orient="auto">
          <path d="M0,0 L6.5,3.25 L0,6.5 Z" fill="#dc2626" />
        </marker>
        <marker id="arr-a-reg" markerWidth="6.5" markerHeight="6.5" refX="5.5" refY="3.25" orient="auto">
          <path d="M0,0 L6.5,3.25 L0,6.5 Z" fill="#d97706" />
        </marker>
      </defs>

      {/* Caso 1: Flutuação */}
      <g>
        <text x="115" y="20" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#059669">
          <SvgSub main="1. Flutuação (ρ" sub="c" after=" < " />
          <SvgSub main="ρ" sub="f" after=")" />
        </text>
        <rect x="25" y="54" width="180" height="128" fill="#0ea5e9" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.6" />
        <line x1="25" y1="54" x2="205" y2="54" stroke="#0284c7" strokeWidth="2" strokeDasharray="4 2" />
        <rect x="85" y="34" width="60" height="52" rx="4" fill="#10b981" fillOpacity="0.28" stroke="#059669" strokeWidth="1.8" />
        <line x1="106" y1="68" x2="106" y2="30" stroke="#059669" strokeWidth="2.4" markerEnd="url(#arr-g-reg)" />
        <text x="93" y="42" fontSize="10.5" fontWeight="700" fill="#059669">E</text>
        <line x1="124" y1="60" x2="124" y2="100" stroke="#dc2626" strokeWidth="2.4" markerEnd="url(#arr-r-reg)" />
        <text x="131" y="99" fontSize="10.5" fontWeight="700" fill="#dc2626">P</text>
        <text x="115" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
          <SvgSub main="E = P (V" sub="sub" after=" < " />
          <SvgSub main="V" sub="total" after=")" />
        </text>
      </g>

      {/* Caso 2: Equilíbrio Neutro */}
      <g>
        <text x="340" y="20" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0284c7">
          <SvgSub main="2. Equilíbrio Neutro (ρ" sub="c" after=" = " />
          <SvgSub main="ρ" sub="f" after=")" />
        </text>
        <rect x="250" y="54" width="180" height="128" fill="#0ea5e9" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.6" />
        <line x1="250" y1="54" x2="430" y2="54" stroke="#0284c7" strokeWidth="2" strokeDasharray="4 2" />
        <rect x="310" y="90" width="60" height="52" rx="4" fill="#0284c7" fillOpacity="0.26" stroke="#0284c7" strokeWidth="1.8" />
        <line x1="331" y1="116" x2="331" y2="70" stroke="#059669" strokeWidth="2.4" markerEnd="url(#arr-g-reg)" />
        <text x="318" y="80" fontSize="10.5" fontWeight="700" fill="#059669">E</text>
        <line x1="349" y1="116" x2="349" y2="160" stroke="#dc2626" strokeWidth="2.4" markerEnd="url(#arr-r-reg)" />
        <text x="357" y="158" fontSize="10.5" fontWeight="700" fill="#dc2626">P</text>
        <text x="340" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
          <SvgSub main="E = P (V" sub="sub" after=" = " />
          <SvgSub main="V" sub="total" after=")" />
        </text>
      </g>

      {/* Caso 3: Afundamento */}
      <g>
        <text x="565" y="20" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#dc2626">
          <SvgSub main="3. Afundamento (ρ" sub="c" after=" > " />
          <SvgSub main="ρ" sub="f" after=")" />
        </text>
        <rect x="475" y="54" width="180" height="128" fill="#0ea5e9" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.6" />
        <line x1="475" y1="54" x2="655" y2="54" stroke="#0284c7" strokeWidth="2" strokeDasharray="4 2" />
        <rect x="535" y="130" width="60" height="52" rx="4" fill="#dc2626" fillOpacity="0.20" stroke="#dc2626" strokeWidth="1.8" />
        <line x1="553" y1="150" x2="553" y2="110" stroke="#059669" strokeWidth="2.2" markerEnd="url(#arr-g-reg)" />
        <text x="540" y="118" fontSize="10.5" fontWeight="700" fill="#059669">E</text>
        <line x1="567" y1="138" x2="567" y2="195" stroke="#dc2626" strokeWidth="2.6" markerEnd="url(#arr-r-reg)" />
        <text x="575" y="196" fontSize="10.5" fontWeight="700" fill="#dc2626">P &gt; E</text>
        <line x1="600" y1="182" x2="600" y2="152" stroke="#d97706" strokeWidth="2.2" markerEnd="url(#arr-a-reg)" />
        <text x="608" y="160" fontSize="10.5" fontWeight="700" fill="#d97706">N</text>
        <text x="565" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
          N = P − E (no fundo)
        </text>
      </g>
    </svg>
  </DiagramaFrame>
);

export const DiagramaEstabilidadeMetacentro: React.FC = () => (
  <DiagramaFrame
    numero="Figura 5"
    titulo="Estabilidade Rotacional de Corpos Flutuantes: Centro de Gravidade (CG) e Metacentro (M)"
    legenda={
      <>
        <strong>Critério de estabilidade:</strong> Quando o corpo inclina, o centro de carena desloca-se para <MathTex tex="B'" />. Se o Metacentro <MathTex tex="M" /> estiver acima do <MathTex tex="CG" /> (<MathTex tex="GM > 0" />), o binário <MathTex tex="(E, P)" /> gera momento restaurador que recompõe o equilíbrio.
      </>
    }
  >
    <svg
      viewBox="0 0 650 222"
      className="w-full h-auto text-slate-700 dark:text-slate-200"
      style={{ fontFamily: SVG_FONT }}
      role="img"
      aria-label="Esquema de corpo flutuante inclinado mostrando centro de carena B linha, centro de gravidade CG e metacentro M"
    >
      <defs>
        <marker id="arr-g-met" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#059669" />
        </marker>
        <marker id="arr-r-met" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#dc2626" />
        </marker>
      </defs>

      {/* Água */}
      <rect x="28" y="108" width="356" height="96" fill="#0ea5e9" fillOpacity="0.18" rx="6" />
      <line x1="22" y1="108" x2="390" y2="108" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" />
      <text x="40" y="100" fontSize="11" fontWeight="700" fill="#0284c7">NA</text>

      {/* Casco inclinado */}
      <g transform="rotate(14 210 115)">
        <polygon points="145,75 275,75 258,155 162,155" fill="#64748b" fillOpacity="0.26" stroke="currentColor" strokeWidth="2" />
        <line x1="210" y1="45" x2="210" y2="165" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="4 3" />
      </g>

      {/* Linha de ação vertical do Empuxo a partir de B' */}
      <circle cx="222" cy="134" r="4" fill="#059669" />
      <text x="231" y="144" fontSize="11" fontWeight="700" fill="#059669">B′ (carena)</text>
      <line x1="222" y1="134" x2="222" y2="46" stroke="#059669" strokeWidth="2.4" markerEnd="url(#arr-g-met)" />
      <text x="231" y="56" fontSize="11.5" fontWeight="700" fill="#059669">E</text>

      {/* Metacentro M na interseção */}
      <circle cx="222" cy="70" r="4.5" fill="#7c3aed" />
      <text x="232" y="75" fontSize="11.5" fontWeight="700" fill="#7c3aed">M (Metacentro)</text>

      {/* CG e vetor Peso */}
      <circle cx="206" cy="112" r="4" fill="#dc2626" />
      <text x="166" y="108" fontSize="11" fontWeight="700" fill="#dc2626">CG</text>
      <line x1="206" y1="112" x2="206" y2="188" stroke="#dc2626" strokeWidth="2.4" markerEnd="url(#arr-r-met)" />
      <text x="191" y="190" fontSize="11.5" fontWeight="700" fill="#dc2626">P</text>

      {/* Resumo à direita */}
      <rect x="410" y="26" width="224" height="168" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.14" />
      <text x="425" y="52" fontSize="12" fontWeight="700" fill="currentColor">
        Altura Metacêntrica (GM)
      </text>
      <text x="425" y="80" fontSize="11.5" fontWeight="700" fill="#059669">
        • GM &gt; 0 (M acima de CG):
      </text>
      <text x="435" y="98" fontSize="11" fill="currentColor">
        Momento restaurador (estável)
      </text>
      <text x="425" y="130" fontSize="11.5" fontWeight="700" fill="#dc2626">
        • GM &lt; 0 (M abaixo de CG):
      </text>
      <text x="435" y="148" fontSize="11" fill="currentColor">
        Momento tombante (instável)
      </text>
      <text x="425" y="176" fontSize="11" fontWeight="700" fill="#7c3aed">
        GM = BM − BG
      </text>
    </svg>
  </DiagramaFrame>
);

export const DiagramaSuperficiePlanaInclinada: React.FC<{ hideNumber?: boolean }> = ({ hideNumber }) => (
  <DiagramaFrame
    numero="Figura 6"
    hideNumber={hideNumber}
    titulo={
      <>
        Distribuição de Pressão, Força Resultante (<MathTex tex="F_R" />) e Centro de Pressão (<MathTex tex="CP" />) em Superfície Plana Inclinada
      </>
    }
    legenda={
      <>
        <strong>Convenção EUREKA:</strong> <MathTex tex="Y" /> é medido ao longo do plano inclinado (<MathTex tex="\theta" />) a partir da superfície livre (NA); <MathTex tex="h_{\text{cg}} = Y_{\text{CG}} \cdot \operatorname{sen}(\theta)" /> e o Centro de Pressão desloca-se <MathTex tex="\Delta y = I_{xx} / (A \cdot Y_{\text{CG}})" /> abaixo do CG (<MathTex tex="h_{\text{cp}} > h_{\text{cg}}" />).
      </>
    }
  >
    <svg
      viewBox="0 0 700 282"
      className="w-full h-auto text-slate-700 dark:text-slate-200"
      style={{ fontFamily: SVG_FONT }}
      role="img"
      aria-label="Diagrama de pressão trapezoidal sobre comporta plana inclinada com pontos A, B, CG, CP e força hidrostática resultante FR"
    >
      <defs>
        <marker id="arr-blue-gate" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#2563eb" />
        </marker>
        <marker id="arr-cyan-gate" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#0284c7" />
        </marker>
      </defs>

      {/* Massa de fluido à esquerda (até a linha inclinada de O(386,46) -> B(282,226)) */}
      <polygon points="32,46 386,46 282,226 32,226" fill="#0ea5e9" fillOpacity="0.16" />

      {/* Superfície livre NA */}
      <line x1="26" y1="46" x2="432" y2="46" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="6 3" />
      <polygon points="54,38 62,38 58,46" fill="#0284c7" />
      <text x="68" y="38" fontSize="11" fontWeight="700" fill="#0284c7">
        NA (Superfície Livre)
      </text>

      {/* Prolongamento do plano inclinado (eixo Y) até O(386, 46), θ = 60° */}
      <line x1="386" y1="46" x2="352" y2="105" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="4 3" />
      <circle cx="386" cy="46" r="3.2" fill="currentColor" />
      <text x="394" y="39" fontSize="11" fontWeight="700" fill="currentColor">O (Y = 0)</text>

      {/* Arco do ângulo θ = 60° em O */}
      <path d="M354,46 A32,32 0 0,0 370,73.7" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <text x="348" y="69" fontSize="11" fontWeight="700" fill="currentColor">θ</text>

      {/* Prisma trapezoidal de pressões (normais exatas à comporta 60°: n = (0.866, 0.5)) */}
      <polygon points="352,105 315,84 170,161 282,226" fill="#0284c7" fillOpacity="0.18" stroke="#0284c7" strokeWidth="1.6" />
      {[
        { x1: 315, y1: 84, x2: 348, y2: 103 },
        { x1: 267, y1: 110, x2: 325, y2: 143 },
        { x1: 219, y1: 135, x2: 302, y2: 183 },
        { x1: 170, y1: 161, x2: 278, y2: 224 },
      ].map((arr, idx) => (
        <line
          key={idx}
          x1={arr.x1}
          y1={arr.y1}
          x2={arr.x2}
          y2={arr.y2}
          stroke="#0284c7"
          strokeWidth="1.5"
          markerEnd="url(#arr-cyan-gate)"
        />
      ))}

      {/* Comporta AB */}
      <line x1="352" y1="105" x2="282" y2="226" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
      <circle cx="352" cy="105" r="4" fill="#1e293b" stroke="#ffffff" strokeWidth="1.2" />
      <circle cx="282" cy="226" r="4" fill="#1e293b" stroke="#ffffff" strokeWidth="1.2" />
      <text x="364" y="106" fontSize="11.5" fontWeight="700" fill="currentColor">A (Topo)</text>
      <text x="294" y="234" fontSize="11.5" fontWeight="700" fill="currentColor">B (Base)</text>

      {/* CG (ponto médio) e CP (abaixo do CG) com marcadores distintos */}
      <circle cx="317" cy="165.5" r="4.8" fill="#059669" stroke="#ffffff" strokeWidth="1.4" />
      <text x="330" y="164" fontSize="11" fontWeight="700" fill="#059669">CG</text>

      <polygon points="309,173.5 315,179.5 309,185.5 303,179.5" fill="#dc2626" stroke="#ffffff" strokeWidth="1.2" />
      <text x="323" y="187" fontSize="11" fontWeight="700" fill="#dc2626">CP</text>

      {/* Vetor Força Resultante FR perpendicular à comporta no CP */}
      <line x1="224" y1="130" x2="300" y2="174.5" stroke="#2563eb" strokeWidth="3.2" markerEnd="url(#arr-blue-gate)" />
      <text x="216" y="122" textAnchor="end" fontSize="12" fontWeight="700" fill="#2563eb">
        <SvgSub main="F" sub="R" after=" = γ · " />
        <SvgSub main="h" sub="cg" after=" · A" />
      </text>

      {/* Linhas auxiliares de profundidade h_cg e h_cp */}
      <line x1="68" y1="46" x2="68" y2="165.5" stroke="#059669" strokeOpacity="0.8" strokeWidth="1.3" strokeDasharray="3 2" />
      <line x1="68" y1="165.5" x2="311" y2="165.5" stroke="#059669" strokeOpacity="0.55" strokeWidth="1.1" strokeDasharray="3 2" />
      <text x="42" y="114" fontSize="10.8" fontWeight="700" fill="#059669">
        <SvgSub main="h" sub="cg" />
      </text>

      <line x1="112" y1="46" x2="112" y2="179.5" stroke="#dc2626" strokeOpacity="0.8" strokeWidth="1.3" strokeDasharray="3 2" />
      <line x1="112" y1="179.5" x2="302" y2="179.5" stroke="#dc2626" strokeOpacity="0.55" strokeWidth="1.1" strokeDasharray="3 2" />
      <text x="86" y="152" fontSize="10.8" fontWeight="700" fill="#dc2626">
        <SvgSub main="h" sub="cp" />
      </text>

      {/* Quadro de relações geométricas e equações */}
      <rect x="434" y="66" width="252" height="178" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.14" />
      <text x="450" y="90" fontSize="11.5" fontWeight="700" fill="currentColor">
        Relações Geométricas
      </text>
      <text x="450" y="116" fontSize="11" fill="currentColor">
        <SvgSub main="• h" sub="cg" after=" = " />
        <SvgSub main="Y" sub="CG" after=" · sen(θ)" />
      </text>
      <text x="450" y="140" fontSize="11" fill="#2563eb" fontWeight="700">
        <SvgSub main="• F" sub="R" after=" = " />
        <SvgSub main="p" sub="cg" after=" · A = γ · " />
        <SvgSub main="h" sub="cg" after=" · A" />
      </text>
      <text x="450" y="166" fontSize="11" fill="#dc2626" fontWeight="700">
        <SvgSub main="• Δy = I" sub="xx" after=" / (A · " />
        <SvgSub main="Y" sub="CG" after=")" />
      </text>
      <text x="450" y="190" fontSize="11" fill="currentColor">
        <SvgSub main="• Y" sub="CP" after=" = " />
        <SvgSub main="Y" sub="CG" after=" + Δy" />
      </text>
      <text x="450" y="214" fontSize="11" fill="currentColor">
        <SvgSub main="• h" sub="cp" after=" = " />
        <SvgSub main="Y" sub="CP" after=" · sen(θ)" />
      </text>
    </svg>
  </DiagramaFrame>
);

export const DiagramaComportaDoisFluidos: React.FC<{ hideNumber?: boolean }> = ({ hideNumber }) => (
  <DiagramaFrame
    numero="Figura 7"
    hideNumber={hideNumber}
    titulo="Comporta Plana Inclinada Submetida a Dois Fluidos em Faces Opostas (Articulação A e Apoio B)"
    legenda={
      <>
        <strong>Equilíbrio estático:</strong> Cada fluido exerce força normal em sua própria face e no respectivo centro de pressão (<MathTex tex="F_{R,1}" /> e <MathTex tex="F_{R,2}" />). O equilíbrio de momentos em torno da articulação <MathTex tex="A" /> (<MathTex tex="\Sigma M_A = 0" />) inclui ainda o peso próprio <MathTex tex="W" /> da comporta e a reação <MathTex tex="R_B" /> no apoio.
      </>
    }
  >
    <svg
      viewBox="0 0 700 278"
      className="w-full h-auto text-slate-700 dark:text-slate-200"
      style={{ fontFamily: SVG_FONT }}
      role="img"
      aria-label="Comporta inclinada AB separando fluido 1 à esquerda e fluido 2 à direita com forças hidrostáticas opostas, peso próprio W e reações em A e B"
    >
      <defs>
        <marker id="arr-b-2f" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#2563eb" />
        </marker>
        <marker id="arr-a-2f" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#d97706" />
        </marker>
        <marker id="arr-r-2f" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#dc2626" />
        </marker>
        <marker id="arr-p-2f" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#7c3aed" />
        </marker>
      </defs>

      {/* Fluido 1 (Esquerda - ex: Glicerina) */}
      <polygon points="44,74 304,74 304,116 244,220 44,220" fill="#f59e0b" fillOpacity="0.20" />
      <line x1="38" y1="74" x2="304" y2="74" stroke="#d97706" strokeWidth="2" strokeDasharray="5 3" />
      <text x="90" y="64" fontSize="11" fontWeight="700" fill="#b45309">
        <SvgSub main="Fluido 1 (ρ" sub="1" after=", " />
        <SvgSub main="h" sub="1" after=")" />
      </text>
      {/* Cota h1 */}
      <line x1="56" y1="74" x2="56" y2="220" stroke="#b45309" strokeOpacity="0.7" strokeWidth="1.2" strokeDasharray="3 2" />
      <text x="62" y="150" fontSize="10.5" fontWeight="700" fill="#b45309">
        <SvgSub main="h" sub="1" />
      </text>

      {/* Fluido 2 (Direita - ex: Água) */}
      <polygon points="304,50 656,50 656,220 244,220 304,116" fill="#0ea5e9" fillOpacity="0.20" />
      <line x1="304" y1="50" x2="660" y2="50" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" />
      <text x="515" y="40" fontSize="11" fontWeight="700" fill="#0284c7">
        <SvgSub main="Fluido 2 (ρ" sub="2" after=", " />
        <SvgSub main="h" sub="2" after=")" />
      </text>
      {/* Cota h2 */}
      <line x1="644" y1="50" x2="644" y2="220" stroke="#0284c7" strokeOpacity="0.7" strokeWidth="1.2" strokeDasharray="3 2" />
      <text x="628" y="140" fontSize="10.5" fontWeight="700" fill="#0284c7">
        <SvgSub main="h" sub="2" />
      </text>

      {/* Fundo horizontal liso */}
      <line x1="34" y1="220" x2="664" y2="220" stroke="currentColor" strokeWidth="2.4" />
      <text x="115" y="242" fontSize="10.5" fill="currentColor" opacity="0.75">
        Fundo horizontal liso
      </text>

      {/* Comporta AB */}
      <line x1="304" y1="116" x2="244" y2="220" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />

      {/* Articulação A */}
      <circle cx="304" cy="116" r="6" fill="#059669" stroke="#ffffff" strokeWidth="1.5" />
      <text x="316" y="115" fontSize="11.5" fontWeight="700" fill="#059669">A (Articulação)</text>

      {/* Apoio B e Reação R_B */}
      <circle cx="244" cy="220" r="4.5" fill="#7c3aed" stroke="#ffffff" strokeWidth="1.2" />
      <text x="228" y="242" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#7c3aed">B</text>
      <line x1="244" y1="256" x2="244" y2="226" stroke="#7c3aed" strokeWidth="2.3" markerEnd="url(#arr-p-2f)" />
      <text x="254" y="252" fontSize="11.5" fontWeight="700" fill="#7c3aed">
        <SvgSub main="R" sub="B" />
      </text>

      {/* Ângulo θ */}
      <path d="M270,220 A26,26 0 0,0 258,198" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <text x="277" y="208" fontSize="11" fontWeight="700" fill="currentColor">θ</text>

      {/* F_R,1 (Esquerda -> Direita, perpendicular à comporta) */}
      <line x1="186" y1="122" x2="262" y2="166" stroke="#d97706" strokeWidth="2.8" markerEnd="url(#arr-a-2f)" />
      <text x="178" y="118" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#b45309">
        <SvgSub main="F" sub="R,1" after=" (em " />
        <SvgSub main="h" sub="cp,1" after=")" />
      </text>

      {/* F_R,2 (Direita -> Esquerda, perpendicular à comporta) */}
      <line x1="358" y1="212" x2="281" y2="167" stroke="#2563eb" strokeWidth="2.8" markerEnd="url(#arr-b-2f)" />
      <text x="366" y="210" fontSize="11.5" fontWeight="700" fill="#2563eb">
        <SvgSub main="F" sub="R,2" after=" (em " />
        <SvgSub main="h" sub="cp,2" after=")" />
      </text>

      {/* Peso próprio W */}
      <circle cx="274" cy="168" r="3.2" fill="#dc2626" />
      <line x1="274" y1="168" x2="274" y2="212" stroke="#dc2626" strokeWidth="2.4" markerEnd="url(#arr-r-2f)" />
      <text x="284" y="204" fontSize="11" fontWeight="700" fill="#dc2626">W = m·g</text>

      {/* Quadro Equação de Momentos */}
      <rect x="434" y="80" width="194" height="104" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.16" />
      <text x="446" y="102" fontSize="11" fontWeight="700" fill="currentColor">Equilíbrio em A:</text>
      <text x="446" y="124" fontSize="10.8" fontWeight="700" fill="#2563eb">
        <SvgSub main="ΣM" sub="A" after=" = " />
        <SvgSub main="M" sub="1" after=" + " />
        <SvgSub main="M" sub="W" after=" − " />
        <SvgSub main="M" sub="2" after=" − " />
        <SvgSub main="R" sub="B" after="·Δx = 0" />
      </text>
      <text x="446" y="148" fontSize="10.2" fill="currentColor" opacity="0.85">
        <SvgSub main="Desencosto em B: R" sub="B" after=" = 0" />
      </text>
      <text x="446" y="168" fontSize="10.2" fill="currentColor" opacity="0.85">
        <SvgSub main="F" sub="R,líq" after=" = |" />
        <SvgSub main="F" sub="R,1" after=" − " />
        <SvgSub main="F" sub="R,2" after="|" />
      </text>
    </svg>
  </DiagramaFrame>
);

export const DiagramaBarragemGravidade: React.FC<{ hideNumber?: boolean }> = ({ hideNumber }) => (
  <DiagramaFrame
    numero="Figura 8"
    hideNumber={hideNumber}
    titulo="Barragem de Gravidade: Diagrama de Pressão Hidrostática, Peso Próprio, Subpressão e Critérios de Segurança"
    legenda={
      <>
        <strong>Estabilidade:</strong> A resultante horizontal <MathTex tex="F_H" /> atua a <MathTex tex="h/3" /> da base (diagrama triangular); o peso próprio <MathTex tex="W" /> (e eventual componente vertical <MathTex tex="F_V" /> sobre face inclinada) estabiliza a estrutura contra o deslizamento e o tombamento em torno do pé de jusante <MathTex tex="C" />, aliviado pela subpressão <MathTex tex="U" />.
      </>
    }
  >
    <svg
      viewBox="0 0 700 282"
      className="w-full h-auto text-slate-700 dark:text-slate-200"
      style={{ fontFamily: SVG_FONT }}
      role="img"
      aria-label="Esquema transversal de barragem de gravidade com diagrama triangular de pressão, força horizontal FH, peso W, subpressão U e ponto C"
    >
      <defs>
        <marker id="arr-b-dam" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#2563eb" />
        </marker>
        <marker id="arr-c-dam" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#0284c7" />
        </marker>
        <marker id="arr-r-dam" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#dc2626" />
        </marker>
        <marker id="arr-a-dam" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#d97706" />
        </marker>
      </defs>

      {/* Reservatório de Montante */}
      <rect x="44" y="74" width="184" height="126" fill="#0ea5e9" fillOpacity="0.18" />
      <line x1="36" y1="74" x2="228" y2="74" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" />
      <polygon points="62,66 70,66 66,74" fill="#0284c7" />
      <text x="76" y="65" fontSize="11" fontWeight="700" fill="#0284c7">NA Montante (h)</text>

      {/* Cota h à esquerda */}
      <line x1="56" y1="74" x2="56" y2="200" stroke="#0284c7" strokeOpacity="0.7" strokeWidth="1.2" strokeDasharray="3 2" />
      <text x="42" y="140" fontSize="10.5" fontWeight="700" fill="#0284c7">h</text>

      {/* Diagrama triangular de pressão na face vertical de montante */}
      <polygon points="228,74 156,200 228,200" fill="#0284c7" fillOpacity="0.20" stroke="#0284c7" strokeWidth="1.6" />
      {[106, 138, 170].map((y) => {
        const xStart = 228 - (72 * (y - 74)) / 126;
        return (
          <line
            key={y}
            x1={xStart}
            y1={y}
            x2="225"
            y2={y}
            stroke="#0284c7"
            strokeWidth="1.3"
            strokeOpacity="0.85"
            markerEnd="url(#arr-c-dam)"
          />
        );
      })}
      <text x="150" y="216" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0284c7">
        <SvgSub main="p" sub="máx" after=" = γ·h" />
      </text>

      {/* Corpo da barragem (perfil trapezoidal) */}
      <polygon points="228,50 266,50 374,200 228,200" fill="#64748b" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" />

      {/* Cota b_crista */}
      <line x1="228" y1="42" x2="266" y2="42" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.2" />
      <line x1="228" y1="38" x2="228" y2="46" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.2" />
      <line x1="266" y1="38" x2="266" y2="46" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.2" />
      <text x="247" y="33" textAnchor="middle" fontSize="10.8" fontWeight="700" fill="currentColor">
        <SvgSub main="b" sub="crista" />
      </text>

      {/* Fundação / Linha de base */}
      <line x1="34" y1="200" x2="430" y2="200" stroke="currentColor" strokeWidth="2.4" />

      {/* Altura H à direita */}
      <line x1="266" y1="50" x2="404" y2="50" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 2" />
      <line x1="398" y1="50" x2="398" y2="200" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" strokeDasharray="3 2" />
      <line x1="393" y1="50" x2="403" y2="50" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" />
      <line x1="393" y1="200" x2="403" y2="200" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" />
      <text x="406" y="129" fontSize="11" fontWeight="700" fill="currentColor">H</text>

      {/* Ponto C (pé de jusante) */}
      <circle cx="374" cy="200" r="4.5" fill="#7c3aed" stroke="#ffffff" strokeWidth="1.2" />
      <text x="383" y="193" fontSize="11.5" fontWeight="700" fill="#7c3aed">C</text>

      {/* Força Horizontal FH a h/3 da base (y = 200 - 126/3 = 158) */}
      <line x1="154" y1="158" x2="224" y2="158" stroke="#2563eb" strokeWidth="3" markerEnd="url(#arr-b-dam)" />
      <text x="146" y="153" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#2563eb">
        <SvgSub main="F" sub="H" after=" = ½·γ·h²" />
      </text>
      <text x="146" y="169" textAnchor="end" fontSize="10" fontWeight="600" fill="#2563eb">
        (<SvgSub main="y" sub="cp" after=" = h/3)" />
      </text>

      {/* Peso Próprio W */}
      <circle cx="282" cy="144" r="3.5" fill="#dc2626" />
      <line x1="282" y1="144" x2="282" y2="195" stroke="#dc2626" strokeWidth="2.6" markerEnd="url(#arr-r-dam)" />
      <text x="291" y="176" fontSize="11.5" fontWeight="700" fill="#dc2626">W</text>

      {/* Subpressão U na base (entre y=200 e y=230) */}
      <polygon points="228,200 374,200 228,230" fill="#f59e0b" fillOpacity="0.22" stroke="#d97706" strokeWidth="1.4" />
      <line x1="276" y1="222" x2="276" y2="203" stroke="#d97706" strokeWidth="2.2" markerEnd="url(#arr-a-dam)" />
      <text x="292" y="232" fontSize="10.8" fontWeight="700" fill="#d97706">
        U (Subpressão)
      </text>

      {/* Cota Base B posicionada claramente abaixo do diagrama de subpressão */}
      <line x1="228" y1="252" x2="374" y2="252" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.2" />
      <line x1="228" y1="247" x2="228" y2="257" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.2" />
      <line x1="374" y1="247" x2="374" y2="257" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.2" />
      <text x="301" y="269" textAnchor="middle" fontSize="10.8" fontWeight="700" fill="currentColor">
        Base B
      </text>

      {/* Quadro de critérios de segurança */}
      <rect x="442" y="38" width="244" height="190" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.14" />
      <text x="456" y="62" fontSize="11.5" fontWeight="700" fill="currentColor">
        Verificação de Segurança
      </text>
      <text x="456" y="88" fontSize="11" fontWeight="700" fill="#059669">
        <SvgSub main="FS" sub="desl" after=" = μ·Σ" />
        <SvgSub main="F" sub="V" after=" / |" />
        <SvgSub main="F" sub="H" after="| ≥ 1,50" />
      </text>
      <text x="456" y="112" fontSize="11" fontWeight="700" fill="#2563eb">
        <SvgSub main="FS" sub="tomb" after=" = " />
        <SvgSub main="M" sub="est" after=" / " />
        <SvgSub main="M" sub="tomb" after=" ≥ 1,50" />
      </text>
      <text x="456" y="140" fontSize="10.5" fill="currentColor" opacity="0.85">
        <SvgSub main="• ΣF" sub="V" after=" = W + " />
        <SvgSub main="F" sub="V" after=" − U" />
      </text>
      <text x="456" y="160" fontSize="10.5" fill="currentColor" opacity="0.85">
        • Momentos tomados em C
      </text>
      <text x="456" y="180" fontSize="10.5" fill="currentColor" opacity="0.85">
        • Barragem em arco: esforço
      </text>
      <text x="464" y="196" fontSize="10.5" fill="currentColor" opacity="0.85">
        transmitido às ombreiras
      </text>
      <text x="456" y="216" fontSize="9.8" fill="currentColor" opacity="0.68">
        <SvgSub main="(Face vertical: F" sub="V" after=" = 0)" />
      </text>
    </svg>
  </DiagramaFrame>
);

export const DiagramaPrensaPascal: React.FC = () => (
  <DiagramaFrame
    numero="Figura 9"
    titulo="Princípio de Pascal: Transmissão Integral de Pressão em Prensa Hidráulica"
    legenda={
      <>
        <strong>Vantagem mecânica:</strong> O acréscimo de pressão <MathTex tex="\Delta p = F_1 / A_1" /> transmite-se integralmente ao êmbolo maior (<MathTex tex="F_2 = F_1 \cdot (A_2 / A_1)" />), mantendo o volume deslocado constante (<MathTex tex="A_1 \cdot d_1 = A_2 \cdot d_2" />).
      </>
    }
  >
    <svg
      viewBox="0 0 640 220"
      className="w-full h-auto text-slate-700 dark:text-slate-200"
      style={{ fontFamily: SVG_FONT }}
      role="img"
      aria-label="Prensa hidráulica mostrando pistão menor A1 com força F1 transmitindo pressão igual ao pistão maior A2 com força F2"
    >
      <defs>
        <marker id="arr-p-pas" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#7c3aed" />
        </marker>
        <marker id="arr-g-pas" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#059669" />
        </marker>
      </defs>

      {/* Fluido em U da prensa */}
      <path
        d="M90,90 L150,90 L150,152 L410,152 L410,90 L550,90 L550,194 L90,194 Z"
        fill="#0ea5e9"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeOpacity="0.5"
        strokeWidth="2"
      />

      {/* Pistão menor A1 */}
      <rect x="92" y="72" width="56" height="18" rx="3" fill="#64748b" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.6" />
      <line x1="120" y1="24" x2="120" y2="68" stroke="#7c3aed" strokeWidth="2.8" markerEnd="url(#arr-p-pas)" />
      <text x="120" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#7c3aed">
        <SvgSub main="F" sub="1" />
      </text>
      <text x="120" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
        <SvgSub main="A" sub="1" />
      </text>

      {/* Pistão maior A2 */}
      <rect x="412" y="72" width="136" height="18" rx="3" fill="#64748b" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.6" />
      <line x1="480" y1="70" x2="480" y2="20" stroke="#059669" strokeWidth="3.2" markerEnd="url(#arr-g-pas)" />
      <text x="480" y="14" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#059669">
        <SvgSub main="F" sub="2" after=" = " />
        <SvgSub main="F" sub="1" after="·(" />
        <SvgSub main="A" sub="2" after="/" />
        <SvgSub main="A" sub="1" after=")" />
      </text>
      <text x="480" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
        <SvgSub main="A" sub="2" after=" > " />
        <SvgSub main="A" sub="1" />
      </text>

      {/* Transmissão de pressão */}
      <text x="280" y="176" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#7c3aed">
        <SvgSub main="Δp = F" sub="1" after=" / " />
        <SvgSub main="A" sub="1" after=" = " />
        <SvgSub main="F" sub="2" after=" / " />
        <SvgSub main="A" sub="2" />
      </text>
      <text x="280" y="136" textAnchor="middle" fontSize="10.5" fill="currentColor" opacity="0.82">
        Conservação de volume:{' '}
        <SvgSub main="A" sub="1" after="·" />
        <SvgSub main="d" sub="1" after=" = " />
        <SvgSub main="A" sub="2" after="·" />
        <SvgSub main="d" sub="2" />
      </text>
    </svg>
  </DiagramaFrame>
);

export const DiagramaTuboU: React.FC = () => (
  <DiagramaFrame
    numero="Figura 10"
    titulo="Manômetro em Tubo em U: Comparação de Colunas de Fluidos Imiscíveis"
    legenda={
      <>
        <strong>Equilíbrio manométrico:</strong> Na mesma cota horizontal de um fluido contínuo em repouso (interface de referência), as pressões são idênticas (<MathTex tex="P_{\text{esq}} = P_{\text{dir}}" />), resultando em <MathTex tex="\rho_1 \cdot h_1 = \rho_2 \cdot h_2" /> quando ambos os ramos estão abertos à atmosfera.
      </>
    }
  >
    <svg
      viewBox="0 0 640 230"
      className="w-full h-auto text-slate-700 dark:text-slate-200"
      style={{ fontFamily: SVG_FONT }}
      role="img"
      aria-label="Manômetro em tubo em U mostrando duas colunas de fluido de densidades diferentes equilibradas na linha horizontal de referência"
    >
      {/* Tubo externo */}
      <path
        d="M120,36 L120,175 A70,45 0 0,0 260,175 L260,36"
        fill="none"
        stroke="currentColor"
        strokeWidth="36"
        strokeOpacity="0.12"
      />
      <path
        d="M102,36 L102,175 A88,58 0 0,0 278,175 L278,36"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M138,36 L138,175 A52,32 0 0,0 242,175 L242,36"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />

      {/* Fluido mais denso na base */}
      <path
        d="M120,145 L120,175 A70,45 0 0,0 260,175 L260,106"
        fill="none"
        stroke="#0284c7"
        strokeWidth="32"
        strokeOpacity="0.35"
      />
      {/* Fluido menos denso à esquerda */}
      <line x1="120" y1="68" x2="120" y2="145" stroke="#f59e0b" strokeWidth="32" strokeOpacity="0.38" />

      {/* Linha de interface horizontal */}
      <line x1="80" y1="145" x2="310" y2="145" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="5 3" />
      <circle cx="120" cy="145" r="3.5" fill="#dc2626" />
      <circle cx="260" cy="145" r="3.5" fill="#dc2626" />
      <text x="316" y="149" fontSize="11" fontWeight="700" fill="#dc2626">
        <SvgSub main="Interface (P" sub="esq" after=" = " />
        <SvgSub main="P" sub="dir" after=")" />
      </text>

      {/* Cotas h1 e h2 */}
      <line x1="78" y1="68" x2="78" y2="145" stroke="#b45309" strokeWidth="1.4" />
      <text x="64" y="110" fontSize="11" fontWeight="700" fill="#b45309">
        <SvgSub main="h" sub="1" />
      </text>
      <line x1="298" y1="106" x2="298" y2="145" stroke="#0284c7" strokeWidth="1.4" />
      <text x="304" y="128" fontSize="11" fontWeight="700" fill="#0284c7">
        <SvgSub main="h" sub="2" />
      </text>

      {/* Rótulos P_atm */}
      <text x="120" y="28" textAnchor="middle" fontSize="10.5" fill="currentColor">
        <SvgSub main="P" sub="atm" />
      </text>
      <text x="260" y="28" textAnchor="middle" fontSize="10.5" fill="currentColor">
        <SvgSub main="P" sub="atm" />
      </text>

      {/* Painel explicativo */}
      <rect x="465" y="42" width="160" height="145" rx="12" fill="none" stroke="currentColor" strokeOpacity="0.14" />
      <text x="480" y="70" fontSize="11.5" fontWeight="700" fill="currentColor">Equilíbrio:</text>
      <text x="480" y="96" fontSize="11" fill="#b45309" fontWeight="700">
        <SvgSub main="ρ" sub="1" after=" · g · " />
        <SvgSub main="h" sub="1" />
      </text>
      <text x="480" y="114" fontSize="11" fill="currentColor">=</text>
      <text x="480" y="132" fontSize="11" fill="#0284c7" fontWeight="700">
        <SvgSub main="ρ" sub="2" after=" · g · " />
        <SvgSub main="h" sub="2" />
      </text>
      <text x="480" y="164" fontSize="10.5" fill="currentColor" opacity="0.8">
        Fluido menos denso
      </text>
      <text x="480" y="178" fontSize="10.5" fill="currentColor" opacity="0.8">
        exige coluna maior.
      </text>
    </svg>
  </DiagramaFrame>
);
