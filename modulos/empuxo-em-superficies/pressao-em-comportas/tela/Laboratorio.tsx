import React, { useState, useEffect, useMemo } from 'react';
import { Maximize, AlertCircle, AlertTriangle } from 'lucide-react';
import {
  FLUIDOS_PREDEFINIDOS,
  FormaComporta,
  PosicaoDobradica,
  ModoPosicionamentoComporta,
  SistemaUnidades,
} from '../dominio/tipos';
import { ConfiguracaoSimulacaoComporta } from '../dominio/configuracao';
import { resolverGrauAberturaPercent, simularComportas } from '../calculos/simulador';
import { getGateYBarTotal } from '../calculos/hidrostatica';
import { CenaPressaoComporta } from '../visual/CenaPressaoComporta';
import { PRESETS, CONFIG_PADRAO_COMPORTA } from '../dominio/presets';
import { PainelResultados } from './PainelResultados';
import { Memorial } from './Memorial';
import { PainelControles } from './PainelControles';
import { salvarNoHistorico } from '../../../../interface/historicoGerenciador';

interface GatePressureLabProps {
    onContextUpdate?: (ctx: string) => void;
}

export const Laboratorio: React.FC<GatePressureLabProps> = ({ onContextUpdate }) => {
  // STATE
  const [config, setConfig] = useState<ConfiguracaoSimulacaoComporta>(CONFIG_PADRAO_COMPORTA);
  const [activePresetKey, setActivePresetKey] = useState<string | null>(null);

  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [analyzedResults, setAnalyzedResults] = useState<any | null>(null);
  
  // Local state for the concrete wall dimensions
  const [wallDims, setWallDims] = useState({ height: 15.6, thickness: 4.2, width: 14.0 });

  const { fluidoMontante, fluidoJusante, comporta } = config;
  const { nivel: upstreamLevel, densidade: density, gravidade: gravity, chave: upstreamFluidKey } = fluidoMontante;
  const { nivel: downstreamLevel, ativo: hasDownstream, chave: downstreamFluidKey } = fluidoJusante;
  
  const { 
      ativa: hasGate, 
      forma: gateShape, 
      largura: gateWidth, 
      altura: gateHeight, 
      profundidadeTopo: gateDepthFromCrest, 
      angulo: gateInclination, 
      posicaoDobradica: hingePosition, 
      temTirante: hasTieRod, 
      apoioParedeLisa: hasSmoothWallSupport,
      posicaoTiranteRelativa: tieRodPosRel, 
      anguloTirante: tieRodAngle, 
      pesoProprio: gateWeight, 
      pesoProprioAtivo: gateWeightEnabled 
  } = comporta;

  const gateOpeningPercent = resolverGrauAberturaPercent(comporta);
  
  const setHasDownstream = (val: boolean) => setConfigManual(prev => ({ 
    ...prev, 
    fluidoJusante: { 
      ...prev.fluidoJusante, 
      ativo: val,
      nivel: (val && prev.fluidoJusante.nivel === 0)
        ? Math.max(0.5, Number((prev.fluidoMontante.nivel * 0.5).toFixed(1)))
        : prev.comporta.apoioFundoLiso
        ? prev.fluidoJusante.nivel
        : Math.min(prev.fluidoJusante.nivel, prev.fluidoMontante.nivel)
    } 
  }));
  
  // LOGIC
  const maxGateHeight = Math.max(0.1, 20 - config.comporta.profundidadeTopo);
  const maxWaterLevel = 25;

  const setGateOpeningPercent = (percent: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(percent)));
      setConfigManual(prev => ({
          ...prev,
          comporta: {
            ...prev.comporta,
            ativa: true,
            aberturaPercent: clamped,
          },
      }));
  };

  const loadPreset = (key: string) => {
      const preset = PRESETS[key];
      if (preset) {
          setConfig(preset);
          setActivePresetKey(key);
          setAnalyzedResults(null);
      }
  };

  const resetDefaults = () => {
      setConfig(CONFIG_PADRAO_COMPORTA);
      setActivePresetKey(null);
      setAnalyzedResults(null);
  };

  // Qualquer edição manual desvincula a simulação ativa
  const setConfigManual: React.Dispatch<React.SetStateAction<ConfiguracaoSimulacaoComporta>> = (action) => {
      setActivePresetKey(null);
      setConfig(action);
  };
  
  const liveResults = useMemo(() => simularComportas(config), [config]);

  useEffect(() => { setAnalyzedResults(null); }, [liveResults]);
  const handleCalculate = () => {
    setAnalyzedResults(liveResults);
    if (liveResults) {
      const weightN = gateWeightEnabled ? gateWeight * gravity : 0;
      const opLabel = liveResults.operacao
        ? `${liveResults.operacao.estadoLabel} (${liveResults.operacao.grauAberturaPercent}%)`
        : 'Fechada (0%)';
      salvarNoHistorico({
        modulo: 'comportas',
        moduloNome: 'Comportas',
        titulo: activePresetKey && PRESETS[activePresetKey]
          ? PRESETS[activePresetKey].title
          : `Comporta ${gateShape} (${gateHeight}m × ${gateWidth}m)`,
        parametros: {
          'Forma': gateShape,
          'Estado': opLabel,
          'Altura (m)': gateHeight,
          'Largura (m)': gateWidth,
          'Inclinação (°)': gateInclination,
          'Nível Montante (m)': upstreamLevel,
          ...(hasDownstream ? { 'Nível Jusante (m)': downstreamLevel } : {}),
        },
        resultados: {
          empuxo: liveResults.forceData.FR_net,
          empuxoFormatado: `${(Math.abs(liveResults.forceData.FR_net) / 1000).toFixed(2)} kN`,
          peso: gateWeightEnabled ? weightN : undefined,
          pesoFormatado: gateWeightEnabled ? `${(weightN / 1000).toFixed(2)} kN (${gateWeight.toFixed(0)} kg)` : undefined,
          centroPressao: `s_cp = ${(liveResults.forceData.s_cp_net).toFixed(2)} m`,
          segurancaOuStatus: opLabel,
        },
      });
    }
  };

  const contextString = useMemo(() => {
    const rad = ((gateInclination || 90) * Math.PI) / 180;
    const sinTheta = Math.sin(rad);
    const cosTheta = Math.cos(rad);
    const deltaZ = gateHeight * sinTheta;
    const deltaX = gateHeight * cosTheta;

    const upFluidName = FLUIDOS_PREDEFINIDOS[upstreamFluidKey]?.nome || upstreamFluidKey;
    const downFluidName = FLUIDOS_PREDEFINIDOS[downstreamFluidKey]?.nome || downstreamFluidKey;
    const gammaUp = fluidoMontante.pesoEspecifico ?? density * gravity;
    const gammaDown = fluidoJusante.pesoEspecifico ?? fluidoJusante.densidade * fluidoJusante.gravidade;
    const upTempHint = upstreamFluidKey.includes('20C') || upFluidName.includes('20 °C') ? ', T=20 °C' : '';
    const downTempHint = downstreamFluidKey.includes('20C') || downFluidName.includes('20 °C') ? ', T=20 °C' : '';

    const ybarTotal = getGateYBarTotal(gateShape, gateHeight);
    const hTopActual =
      config.comporta.modoPosicionamento === ModoPosicionamentoComporta.Y_CG_DIRETO &&
      config.comporta.y_cg_direto !== undefined
        ? config.comporta.y_cg_direto * sinTheta - ybarTotal * sinTheta
        : gateDepthFromCrest;
    const yTop = upstreamLevel - hTopActual;
    const yBot = Math.max(0, yTop - deltaZ);

    const activePreset = activePresetKey && PRESETS[activePresetKey] ? PRESETS[activePresetKey] : null;
    const presetTitle = activePreset ? `${activePresetKey} — ${activePreset.title}` : 'Configuração personalizada';
    const unitLabel = config.sistemaUnidades === SistemaUnidades.TECNICO_KGF ? 'Técnico (kgf, kgf/m²)' : 'SI (kN, kPa)';
    const opSrc = analyzedResults?.operacao ?? liveResults.operacao;
    const opInfo = opSrc
      ? `${opSrc.estadoLabel} (${opSrc.grauAberturaPercent}% aberta, altura livre vertical=${opSrc.alturaLivreVertical.toFixed(2)} m)`
      : 'Fechada (0%)';

    const sidesDesc = hasDownstream
      ? 'DOIS FLUIDOS EM FACES OPOSTAS da comporta (NÃO são camadas verticais sobrepostas): fluido de montante atua na face esquerda e fluido de jusante atua na face direita.'
      : 'Fluido apenas na face esquerda (montante); face direita (jusante) seca/atmosférica.';

    const upRes = analyzedResults?.forceData?.up;
    const downRes = analyzedResults?.forceData?.down;

    const fmtSideStats = (side: any) => {
      if (!analyzedResults || !side || !(side.FR > 1e-6)) return '';
      return `, A_molhada=${side.area.toFixed(3)} m², h_CG=${side.h_cg.toFixed(4)} m, Y_CG=${(side.Y_CG ?? 0).toFixed(4)} m, p_CG=${(side.p_cg / 1000).toFixed(3)} kPa, F_R=${(side.FR / 1000).toFixed(3)} kN (${side.FR.toFixed(2)} N / ${(side.FR / gravity).toFixed(1)} kgf), s_CP(desde topo A)=${side.s_cp.toFixed(4)} m, Y_CP=${(side.Y_CP ?? 0).toFixed(4)} m, h_CP=${side.h_cp.toFixed(4)} m`;
    };

    const upFluidDesc =
      `Face Esquerda (Montante): fluido=${upFluidName}${upTempHint}, massa específica ρ_mont=${density} kg/m³, γ_mont=${gammaUp.toFixed(2)} N/m³, g=${gravity} m/s², nível_mont=${upstreamLevel.toFixed(3)} m, h_topo_mont=${hTopActual.toFixed(4)} m${fmtSideStats(upRes)}`;

    const isAutoRbZeroLevel = Boolean(
      comporta.apoioFundoLiso &&
        hingePosition === PosicaoDobradica.TOP &&
        comporta.resolverProfundidadeRbZero &&
        gateOpeningPercent < 100
    );
    const liveEqH = liveResults.equilibrium?.h_jusante_eq;
    const liveNivelJusEfetivo = liveResults.hidraulica?.nivelJusanteEfetivo;

    let grandezaPedida = 'força hidrostática resultante (F_R) e localização do centro de pressão';
    if (isAutoRbZeroLevel && hasDownstream) {
      const targetFluidLabel = downstreamFluidKey.startsWith('agua') ? 'da água' : `de ${downFluidName.toLowerCase()}`;
      grandezaPedida = `profundidade h ${targetFluidLabel} a jusante para que a força de contato em B seja nula (R_B = 0)`;
    } else if (comporta.apoioFundoLiso && hingePosition === PosicaoDobradica.TOP) {
      grandezaPedida = 'forças hidrostáticas em ambas as faces, reações nos apoios A e B e equilíbrio de momentos';
    } else if (hasSmoothWallSupport && hingePosition !== PosicaoDobradica.NONE) {
      grandezaPedida = 'força hidrostática resultante (F_R), centro de pressão (h_CP), reação horizontal na parede lisa (P) e reações na articulação B (B_x e B_y)';
    } else if (hingePosition === PosicaoDobradica.CENTER || comporta.eixoRotacaoCentral) {
      grandezaPedida = 'módulo e ponto de aplicação da força hidrostática resultante (F_R, h_CP) e momento necessário no eixo central para abrir a comporta';
    } else if (hasTieRod && hingePosition !== PosicaoDobradica.NONE) {
      grandezaPedida = 'força hidrostática resultante (F_R), centro de pressão (h_CP) e força no tirante para equilíbrio';
    }

    let downFluidDesc = 'Face Direita (Jusante): inativa (sem fluido).';
    if (hasDownstream) {
      if (isAutoRbZeroLevel) {
        if (analyzedResults) {
          const hEq = analyzedResults.equilibrium?.h_jusante_eq ?? liveEqH ?? 0;
          const nivelJus = analyzedResults.hidraulica?.nivelJusanteEfetivo ?? liveNivelJusEfetivo ?? (yBot + hEq);
          const hTopDown = nivelJus - yTop;
          downFluidDesc =
            `Face Direita (Jusante): fluido=${downFluidName}${downTempHint}, massa específica ρ_jus=${fluidoJusante.densidade} kg/m³, γ_jus=${gammaDown.toFixed(2)} N/m³, g=${fluidoJusante.gravidade} m/s², campo_nivel_jus=BLOQUEADO para edição manual (cálculo automático ativo: 'Calcular h para R_B = 0'), h_eq(R_B=0)=${hEq.toFixed(4)} m (exibido=${hEq.toFixed(3)} m), nível_efetivo=${nivelJus.toFixed(4)} m, h_topo_jus=${hTopDown.toFixed(4)} m${fmtSideStats(downRes)}`;
        } else if (liveEqH !== undefined) {
          const nivelJusPrevia = liveNivelJusEfetivo ?? (yBot + liveEqH);
          const hTopDownPrevia = nivelJusPrevia - yTop;
          downFluidDesc =
            `Face Direita (Jusante): fluido=${downFluidName}${downTempHint}, massa específica ρ_jus=${fluidoJusante.densidade} kg/m³, γ_jus=${gammaDown.toFixed(2)} N/m³, g=${fluidoJusante.gravidade} m/s², campo_nivel_jus=BLOQUEADO para edição manual (cálculo automático ativo: 'Calcular h para R_B = 0'), h=incógnita de equilíbrio ainda NÃO submetida à análise formal (Status: Aguardando Análise; prévia calculada ao vivo exibida na interface travada: h_eq_prévia=${liveEqH.toFixed(4)} m / exibido=${liveEqH.toFixed(3)} m, nível_prévia=${nivelJusPrevia.toFixed(4)} m, h_topo_jus_prévia=${hTopDownPrevia.toFixed(4)} m; clique em Analisar para consolidar forças, momentos e reações).`;
        } else {
          downFluidDesc =
            `Face Direita (Jusante): fluido=${downFluidName}${downTempHint}, massa específica ρ_jus=${fluidoJusante.densidade} kg/m³, γ_jus=${gammaDown.toFixed(2)} N/m³, g=${fluidoJusante.gravidade} m/s², campo_nivel_jus=BLOQUEADO para edição manual (cálculo automático ativo: 'Calcular h para R_B = 0'), h=incógnita ainda não calculada/aguardando análise.`;
        }
      } else {
        const nivelJus = analyzedResults
          ? (analyzedResults.hidraulica?.nivelJusanteEfetivo ?? downstreamLevel)
          : downstreamLevel;
        const hTopDown = nivelJus - yTop;
        const floorNote = comporta.apoioFundoLiso
          ? ' (modo manual com fundo liso: cálculo automático R_B=0 desativado)'
          : '';
        downFluidDesc =
          `Face Direita (Jusante): fluido=${downFluidName}${downTempHint}, massa específica ρ_jus=${fluidoJusante.densidade} kg/m³, γ_jus=${gammaDown.toFixed(2)} N/m³, g=${fluidoJusante.gravidade} m/s², campo_nivel_jus=EDITÁVEL${floorNote}, nível_jus=${nivelJus.toFixed(3)} m, h_topo_jus=${hTopDown.toFixed(4)} m${fmtSideStats(downRes)}`;
      }
    }

    const dW_calc =
      comporta.bracoPesoHorizontal !== undefined && comporta.bracoPesoHorizontal > 0
        ? comporta.bracoPesoHorizontal
        : ybarTotal * cosTheta;
    const weightN = gateWeight * gravity;
    const weightMomentNm = weightN * dW_calc;
    const weightDesc =
      gateWeightEnabled && gateWeight > 0
        ? `Peso próprio: ativo, massa m=${gateWeight} kg, W=m·g=${weightN.toFixed(2)} N (${(weightN / 1000).toFixed(4)} kN), vertical para baixo no CG (s_CG=${ybarTotal.toFixed(3)} m a partir do topo A, braço horizontal até A d_W=${dW_calc.toFixed(4)} m, momento em A M_W,A=${weightMomentNm.toFixed(2)} N·m = ${(weightMomentNm / 1000).toFixed(4)} kN·m).`
        : 'Peso próprio: desprezado / inativo.';

    let supportDesc = 'Apoios/Vinculações: sem articulação ou tirante selecionado.';
    if (comporta.apoioFundoLiso && hingePosition === PosicaoDobradica.TOP) {
      supportDesc =
        `Apoios/Vinculações: Articulação fixa no topo A à direita (cota y_A=${yTop.toFixed(3)} m; reações Ax e Ay; ΣM_A = 0) e apoio sobre fundo horizontal liso na base B à esquerda (cota y_B=${yBot.toFixed(3)} m; reação normal vertical para cima R_B >= 0; perda de contato em B implica R_B = 0). Convenção de momentos em A (anti-horário +): ΣM_A = M_mont,A + M_W,A - M_jus,A - R_B·Δx = 0, onde a força hidrostática de montante na face esquerda (+M_mont,A) e o peso próprio (+M_W,A) tendem a girar no sentido anti-horário pressionando B sobre o fundo (aumentam R_B > 0), enquanto a força hidrostática de jusante na face direita (-M_jus,A) e R_B·Δx atuam no sentido horário.`;
    } else if (hasSmoothWallSupport && hingePosition !== PosicaoDobradica.NONE) {
      supportDesc =
        `Apoios/Vinculações: Articulação fixa na base B à esquerda (cota y_B=${yBot.toFixed(3)} m; reações Bx e By; ΣM_B = 0) e apoio em parede vertical lisa no topo A à direita (cota y_A=${yTop.toFixed(3)} m; sem atrito vertical; reação exclusivamente horizontal P para a esquerda, com braço vertical Δz até B).`;
    } else if (hingePosition === PosicaoDobradica.CENTER || comporta.eixoRotacaoCentral) {
      supportDesc =
        `Apoios/Vinculações: Eixo horizontal de rotação passando pelo centroide (diâmetro central a h_eixo=${(comporta.profundidadeEixo ?? (hTopActual + deltaZ / 2)).toFixed(2)} m).`;
    } else if (hingePosition !== PosicaoDobradica.NONE) {
      const hingeLabel = hingePosition === PosicaoDobradica.TOP ? `topo (A, y=${yTop.toFixed(3)} m)` : `base (B, y=${yBot.toFixed(3)} m)`;
      supportDesc = `Apoios/Vinculações: Articulação no ${hingeLabel}${hasTieRod ? `, com tirante em ${(tieRodPosRel * 100).toFixed(0)}% da comporta a ${tieRodAngle}°` : ''}.`;
    }

    let resultsDesc =
      `Resultados do motor determinístico: AGUARDANDO ANÁLISE (o botão 'Analisar' ainda não foi acionado ou parâmetros foram alterados após a última análise; forças hidrostáticas finais, momentos e reações ainda não foram consolidados pelo usuário${isAutoRbZeroLevel && liveEqH !== undefined ? `; interface exibe apenas a prévia automática travada h_eq_prévia=${liveEqH.toFixed(4)} m` : ''}).`;
    if (analyzedResults) {
      const eq = analyzedResults.equilibrium;
      const fd = analyzedResults.forceData;
      const frNet = fd.FR_net;
      const netDir = Math.abs(frNet) < 1e-6 ? 'nula' : frNet > 0 ? 'esquerda → direita' : 'direita → esquerda';
      if (eq?.apoioFundoAtivo) {
        const mUp = eq.M_up_A ?? 0;
        const mW = eq.M_W_A ?? 0;
        const mDown = eq.M_down_A ?? 0;
        const mRes = eq.M_hinge ?? (mUp + mW - mDown);
        resultsDesc =
          `Resultados do motor determinístico (ANALISADO): h_eq(R_B=0)=${(eq.h_jusante_eq ?? 0).toFixed(4)} m (exibido ${(eq.h_jusante_eq ?? 0).toFixed(3)} m), M_mont,A=${(mUp / 1000).toFixed(4)} kN·m (${mUp.toFixed(2)} N·m, anti-horário +), M_W,A=${(mW / 1000).toFixed(4)} kN·m (${mW.toFixed(2)} N·m, anti-horário +), M_jus,A=${(mDown / 1000).toFixed(4)} kN·m (${mDown.toFixed(2)} N·m, horário -), M_res,A=${(mRes / 1000).toFixed(4)} kN·m (${mRes.toFixed(2)} N·m), R_B=${((eq.R_B ?? 0) / 1000).toFixed(4)} kN (${(eq.R_B ?? 0).toFixed(2)} N), Ax=${((eq.Rx_hinge ?? 0) / 1000).toFixed(3)} kN, Ay=${((eq.Ry_hinge ?? 0) / 1000).toFixed(3)} kN, R_A=${((eq.R_hinge ?? 0) / 1000).toFixed(3)} kN, F_R,líq=${(Math.abs(frNet) / 1000).toFixed(3)} kN (${netDir}).`;
      } else if (eq?.apoioParedeAtivo) {
        resultsDesc =
          `Resultados do motor determinístico (ANALISADO): F_R=${(Math.abs(frNet) / 1000).toFixed(3)} kN (${netDir}), s_CP(desde topo A)=${fd.s_cp_net.toFixed(4)} m, s_CP(desde base B)=${(eq.d_cp_hinge ?? 0).toFixed(4)} m, P_apoio(A)=${((eq.P_apoio ?? 0) / 1000).toFixed(3)} kN, Bx=${((eq.Rx_hinge ?? 0) / 1000).toFixed(3)} kN, By=${((eq.Ry_hinge ?? 0) / 1000).toFixed(3)} kN, R_B=${((eq.R_hinge ?? 0) / 1000).toFixed(3)} kN.`;
      } else if (eq?.eixoCentralAtivo) {
        resultsDesc =
          `Resultados do motor determinístico (ANALISADO): F_R=${(Math.abs(frNet) / 1000).toFixed(3)} kN, excentricidade e=${(eq.excentricidadeEixo ?? 0).toFixed(4)} m, M_hidrostático=${((eq.M_hidrostatico_eixo ?? 0) / 1000).toFixed(3)} kN·m, M_abertura=${((eq.M_abertura_eixo ?? 0) / 1000).toFixed(3)} kN·m.`;
      } else {
        resultsDesc =
          `Resultados do motor determinístico (ANALISADO): F_R,líq=${(Math.abs(frNet) / 1000).toFixed(3)} kN (${netDir}), s_CP_líq(desde topo)=${fd.s_cp_net.toFixed(4)} m${eq && hingePosition !== PosicaoDobradica.NONE ? `, M_articulação=${(eq.M_hinge / 1000).toFixed(3)} kN·m` : ''}${hasTieRod && eq ? `, F_tirante=${(eq.F_tie / 1000).toFixed(3)} kN` : ''}.`;
      }
    }

    const slopeDesc =
      gateInclination < 89.99
        ? `inclinação θ=${gateInclination}° com a horizontal (topo A à direita, base B à esquerda por Δx=${deltaX.toFixed(4)} m)`
        : `inclinação θ=90° (vertical)`;

    return [
      `MÓDULO: Comportas Planas | Cenário: ${presetTitle} | Status: ${analyzedResults ? 'Analisado' : 'Aguardando Análise'} | Sistema de Unidades: ${unitLabel}`,
      activePreset ? `Enunciado: ${activePreset.enunciado.replace(/\s+/g, ' ').trim()}` : '',
      `Grandeza pedida: ${grandezaPedida}`,
      `Geometria da comporta: forma=${gateShape}, largura b=${gateWidth} m, comprimento inclinado L=${gateHeight} m (ao longo da comporta, NÃO confundir com desnível vertical), ${slopeDesc}, desnível vertical Δz=L·sen(θ)=${deltaZ.toFixed(4)} m, projeção horizontal Δx=L·cos(θ)=${deltaX.toFixed(4)} m, h_topo_mont=${hTopActual.toFixed(4)} m, cota topo y_topo=${yTop.toFixed(4)} m, cota base y_bot=${yBot.toFixed(4)} m, Operação=${opInfo}`,
      `Disposição dos fluidos: ${sidesDesc}`,
      upFluidDesc,
      downFluidDesc,
      weightDesc,
      supportDesc,
      resultsDesc,
    ]
      .filter(Boolean)
      .join(' | ');
  }, [
    activePresetKey,
    analyzedResults,
    comporta,
    config.comporta.modoPosicionamento,
    config.comporta.y_cg_direto,
    config.sistemaUnidades,
    density,
    downstreamFluidKey,
    downstreamLevel,
    fluidoJusante,
    fluidoMontante,
    gateDepthFromCrest,
    gateHeight,
    gateInclination,
    gateOpeningPercent,
    gateShape,
    gateWeight,
    gateWeightEnabled,
    gateWidth,
    gravity,
    hasDownstream,
    hasSmoothWallSupport,
    hasTieRod,
    hingePosition,
    liveResults,
    tieRodAngle,
    tieRodPosRel,
    upstreamFluidKey,
    upstreamLevel,
  ]);

  useEffect(() => {
    if (onContextUpdate) {
      onContextUpdate(contextString);
    }
  }, [contextString, onContextUpdate]);

  // Handle Dimensions based on shape
  const handleHeightChange = (val: number) => {
      setConfigManual(prev => {
          let newWidth = prev.comporta.largura;
          if (prev.comporta.forma === FormaComporta.CIRCULAR) { newWidth = val; }
          if (prev.comporta.forma === FormaComporta.SEMI_CIRCULAR) { newWidth = val * 2; }
          const sinTheta = Math.sin(((prev.comporta.angulo || 90) * Math.PI) / 180);
          const ybarTotal = getGateYBarTotal(prev.comporta.forma, val);
          if (prev.comporta.modoPosicionamento === ModoPosicionamentoComporta.Y_CG_DIRETO && prev.comporta.y_cg_direto !== undefined) {
              const h_topo = prev.comporta.y_cg_direto * sinTheta - ybarTotal * sinTheta;
              return {
                  ...prev,
                  comporta: {
                      ...prev.comporta,
                      altura: val,
                      largura: newWidth,
                      profundidadeTopo: parseFloat(h_topo.toFixed(3)),
                  },
              };
          }
          const calculatedY_CG = prev.comporta.profundidadeTopo / Math.max(0.01, sinTheta) + ybarTotal;
          const nextProfTopo = prev.comporta.apoioFundoLiso
            ? Math.max(0, prev.fluidoMontante.nivel - val * sinTheta)
            : prev.comporta.profundidadeTopo;
          const nextNivelMontante = prev.comporta.articulacaoParedeVerticalA
            ? parseFloat((nextProfTopo + val * sinTheta).toFixed(3))
            : prev.fluidoMontante.nivel;
          return {
              ...prev,
              fluidoMontante: {
                  ...prev.fluidoMontante,
                  nivel: nextNivelMontante,
              },
              comporta: {
                  ...prev.comporta,
                  altura: val,
                  largura: newWidth,
                  profundidadeTopo: nextProfTopo,
                  y_cg_direto: parseFloat(calculatedY_CG.toFixed(3)),
              },
          };
      });
  };

  const handleShapeChange = (newShape: FormaComporta) => {
      setConfigManual(prev => {
          let newWidth = prev.comporta.largura;
          if (newShape === FormaComporta.CIRCULAR) { newWidth = prev.comporta.altura; }
          if (newShape === FormaComporta.SEMI_CIRCULAR) { newWidth = prev.comporta.altura * 2; }
          const sinTheta = Math.sin(((prev.comporta.angulo || 90) * Math.PI) / 180);
          const ybarTotal = getGateYBarTotal(newShape, prev.comporta.altura);
          if (prev.comporta.modoPosicionamento === ModoPosicionamentoComporta.Y_CG_DIRETO && prev.comporta.y_cg_direto !== undefined) {
              const h_topo = prev.comporta.y_cg_direto * sinTheta - ybarTotal * sinTheta;
              return {
                  ...prev,
                  comporta: {
                      ...prev.comporta,
                      forma: newShape,
                      largura: newWidth,
                      profundidadeTopo: parseFloat(h_topo.toFixed(3)),
                  },
              };
          }
          const calculatedY_CG = prev.comporta.profundidadeTopo / Math.max(0.01, sinTheta) + ybarTotal;
          return {
              ...prev,
              comporta: {
                  ...prev.comporta,
                  forma: newShape,
                  largura: newWidth,
                  y_cg_direto: parseFloat(calculatedY_CG.toFixed(3)),
              },
          };
      });
  };

  const validationAlerts: string[] = useMemo(() => {
    const alerts: string[] = [];
    const ang = gateInclination ?? 90;
    if (ang <= 0) {
      alerts.push('Ângulo de inclinação nulo ou negativo (θ ≤ 0°): risco de indeterminação física e divisão por zero (sen θ = 0).');
    }
    if (hasDownstream && downstreamLevel > upstreamLevel && !comporta.apoioFundoLiso) {
      alerts.push('Nível de jusante maior que o de montante: fluxo de escoamento reverso ou equilíbrio inviável.');
    }
    const ybarTotal = getGateYBarTotal(gateShape, gateHeight);
    const h_topo = config.comporta.modoPosicionamento === ModoPosicionamentoComporta.Y_CG_DIRETO && config.comporta.y_cg_direto !== undefined
      ? config.comporta.y_cg_direto * Math.sin((ang * Math.PI) / 180) - ybarTotal * Math.sin((ang * Math.PI) / 180)
      : gateDepthFromCrest;

    if (h_topo < -1e-4) {
      alerts.push('Profundidade do topo da comporta negativa: a crista da comporta está posicionada acima da linha d\'água (NA).');
    }
    const h_bot = h_topo + gateHeight * Math.sin((ang * Math.PI) / 180);
    if (h_bot > upstreamLevel + 1e-4) {
      alerts.push('Comporta excede a profundidade disponível: a base da comporta ultrapassa o fundo do reservatório.');
    }
    return alerts;
  }, [gateInclination, hasDownstream, downstreamLevel, upstreamLevel, config.comporta, gateDepthFromCrest, gateHeight, gateShape]);

  const activePresetExport = activePresetKey && PRESETS[activePresetKey] ? PRESETS[activePresetKey] : null;
  const upFluidNameExport = FLUIDOS_PREDEFINIDOS[upstreamFluidKey]?.nome || upstreamFluidKey;
  const downFluidNameExport = FLUIDOS_PREDEFINIDOS[downstreamFluidKey]?.nome || downstreamFluidKey;
  const gammaUpExport = fluidoMontante.pesoEspecifico ?? density * gravity;
  const gammaDownExport = fluidoJusante.pesoEspecifico ?? fluidoJusante.densidade * fluidoJusante.gravidade;
  const isAutoRbZeroExport = Boolean(
    comporta.apoioFundoLiso &&
      hingePosition === PosicaoDobradica.TOP &&
      comporta.resolverProfundidadeRbZero &&
      gateOpeningPercent < 100
  );
  const effectiveDownstreamLevelExport = hasDownstream
    ? (analyzedResults?.hidraulica?.nivelJusanteEfetivo ??
        liveResults.hidraulica?.nivelJusanteEfetivo ??
        downstreamLevel)
    : 0;
  const hEqRbZeroExport = isAutoRbZeroExport
    ? (analyzedResults?.equilibrium?.h_jusante_eq ?? liveResults.equilibrium?.h_jusante_eq ?? null)
    : null;

  let grandezaPedidaExport = 'força hidrostática resultante (F_R) e localização do centro de pressão';
  if (isAutoRbZeroExport && hasDownstream) {
    const targetFluidLabel = downstreamFluidKey.startsWith('agua')
      ? 'da água'
      : `de ${downFluidNameExport.toLowerCase()}`;
    grandezaPedidaExport = `profundidade h ${targetFluidLabel} a jusante para que a força de contato em B seja nula (R_B = 0)`;
  } else if (comporta.apoioFundoLiso && hingePosition === PosicaoDobradica.TOP) {
    grandezaPedidaExport = 'forças hidrostáticas em ambas as faces, reações nos apoios A e B e equilíbrio de momentos';
  } else if (hasSmoothWallSupport && hingePosition !== PosicaoDobradica.NONE) {
    grandezaPedidaExport = 'força hidrostática resultante (F_R), centro de pressão (h_CP), reação horizontal na parede lisa (P) e reações na articulação B (B_x e B_y)';
  } else if (hingePosition === PosicaoDobradica.CENTER || comporta.eixoRotacaoCentral) {
    grandezaPedidaExport = 'módulo e ponto de aplicação da força hidrostática resultante (F_R, h_CP) e momento necessário no eixo central para abrir a comporta';
  } else if (hasTieRod && hingePosition !== PosicaoDobradica.NONE) {
    grandezaPedidaExport = 'força hidrostática resultante (F_R), centro de pressão (h_CP) e força no tirante para equilíbrio';
  }

  const exportData = {
    tipo: 'comportas',
    geometria: `Comporta ${gateShape}`,
    dimensoes: {
      'Altura (m)': gateHeight,
      'Base/Largura (m)': gateWidth,
      'Inclinação (°)': gateInclination
    },
    empuxo: analyzedResults ? analyzedResults.forceData.FR_net : 0,
    peso: gateWeightEnabled ? gateWeight * gravity : 0,
    volumeDeslocado: analyzedResults ? 1 : 0,
    alturaSubmersa: upstreamLevel,
    densidadeFluido: density,
    pesoEspecificoFluido: gammaUpExport,
    gravidade: gravity,
    sistemaUnidades: config.sistemaUnidades,
    presetKey: activePresetKey,
    titulo: activePresetExport ? activePresetExport.title : null,
    enunciado: activePresetExport ? activePresetExport.enunciado : null,
    grandezaPedida: grandezaPedidaExport,
    fluidoMontante: {
      chave: upstreamFluidKey,
      nome: upFluidNameExport,
      densidade: density,
      pesoEspecifico: gammaUpExport,
      nivel: upstreamLevel,
    },
    fluidoJusante: {
      ativo: hasDownstream,
      chave: downstreamFluidKey,
      nome: downFluidNameExport,
      densidade: fluidoJusante.densidade,
      pesoEspecifico: gammaDownExport,
      nivel: effectiveDownstreamLevelExport,
      nivelConfigurado: downstreamLevel,
      hEquilibrioRbZero: hEqRbZeroExport,
    },
    massaComporta: gateWeightEnabled ? gateWeight : 0,
    pesoProprio: gateWeightEnabled ? gateWeight * gravity : 0,
    pesoProprioAtivo: gateWeightEnabled,
    apoios: {
      articulacao: hingePosition,
      apoioFundoLiso: Boolean(comporta.apoioFundoLiso),
      resolverProfundidadeRbZero: isAutoRbZeroExport,
      apoioParedeLisa: Boolean(hasSmoothWallSupport),
      articulacaoParedeVerticalA: Boolean(comporta.articulacaoParedeVerticalA),
      temTirante: hasTieRod,
      posicaoTiranteRelativa: tieRodPosRel,
      anguloTirante: tieRodAngle,
      eixoRotacaoCentral: Boolean(hingePosition === PosicaoDobradica.CENTER || comporta.eixoRotacaoCentral),
      profundidadeEixo: comporta.profundidadeEixo ?? null,
    },
    isAnalyzed: !!analyzedResults,
    analyzedResults: analyzedResults
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-1 lg:min-h-0 lg:overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] gap-6 lg:flex-1 lg:h-full lg:min-h-0 lg:overflow-hidden">
        
        {/* --- LEFT SIDEBAR: CONTROLS --- */}
        <PainelControles 
            config={config} 
            setConfig={setConfigManual} 
            hasDownstream={hasDownstream} 
            setHasDownstream={setHasDownstream} 
            maxGateHeight={maxGateHeight} 
            maxWaterLevel={maxWaterLevel} 
            gateOpeningPercent={gateOpeningPercent}
            setGateOpeningPercent={setGateOpeningPercent}
            loadPreset={loadPreset} 
            presets={PRESETS}
            activePresetKey={activePresetKey}
            onResetDefaults={resetDefaults}
            handleHeightChange={handleHeightChange} 
            handleShapeChange={handleShapeChange} 
            liveH_eq={liveResults.equilibrium?.h_jusante_eq}
            wallDims={wallDims}
            setWallDims={setWallDims}
        />

        {/* --- CENTER: SCENE --- */}
        <div id="areaSimulacao" data-simulacao={JSON.stringify(exportData)} className="lg:col-span-6 relative bg-white rounded-3xl border border-blue-100/50 shadow-2xl shadow-blue-200/20 overflow-hidden flex flex-col h-[500px] lg:h-full lg:max-h-full lg:min-h-0">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 z-20"></div>

          {/* Banner de Validações e Alertas Visuais (Item 6) */}
          {validationAlerts.length > 0 && (
            <div className="absolute top-4 left-4 right-4 z-40 flex flex-col gap-1.5 pointer-events-auto animate-in fade-in slide-in-from-top-2">
              {validationAlerts.map((alert, idx) => (
                <div key={idx} className="flex items-center gap-2.5 px-4 py-2 bg-amber-500/95 backdrop-blur-md text-white text-[11px] font-bold rounded-xl shadow-lg border border-amber-400">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-white" />
                  <span className="flex-1">{alert}</span>
                </div>
              ))}
            </div>
          )}

            <CenaPressaoComporta
                upstreamLevel={upstreamLevel} downstreamLevel={hasDownstream ? (liveResults.hidraulica?.nivelJusanteEfetivo ?? downstreamLevel) : 0}
                upstreamFluidKey={upstreamFluidKey} downstreamFluidKey={downstreamFluidKey}
                upstreamDensity={density} downstreamDensity={fluidoJusante.densidade}
                gravity={gravity} liveResults={liveResults}
                hasGate={hasGate} gateOpeningPercent={gateOpeningPercent} gateShape={gateShape}
                gateWidth={gateWidth} gateHeight={gateHeight} gateDepthFromCrest={gateDepthFromCrest}
                gateInclination={gateInclination}
                wallDims={wallDims}
                sistemaUnidades={config.sistemaUnidades}
                modoPosicionamento={config.comporta.modoPosicionamento}
                y_cg_direto={config.comporta.y_cg_direto}
                force={analyzedResults ? analyzedResults.forceData.FR_net : 0} 
                s_cp={analyzedResults ? analyzedResults.forceData.s_cp_net : 0}
                hingePosition={hingePosition}
                hasTieRod={hasTieRod}
                hasSmoothWallSupport={Boolean(hasSmoothWallSupport)}
                hasSmoothFloorSupport={Boolean(comporta.apoioFundoLiso)}
                hasVerticalWallHingeA={Boolean(comporta.articulacaoParedeVerticalA)}
                tieRodPosRel={tieRodPosRel}
                tieRodAngle={tieRodAngle}
                gateWeight={gateWeight}
                gateWeightEnabled={gateWeightEnabled}
                isAnalyzed={!!analyzedResults}
                onCalculate={handleCalculate}
                onReset={() => setAnalyzedResults(null)}
            />
        </div>

        {/* --- RIGHT SIDEBAR: RESULTS --- */}
        <PainelResultados 
          analyzedResults={analyzedResults}
          liveOperacao={liveResults.operacao}
          showDetails={showDetails}
          setShowDetails={setShowDetails}
          hingePosition={hingePosition}
          hasTieRod={hasTieRod}
          hasSmoothWallSupport={Boolean(hasSmoothWallSupport)}
          hasSmoothFloorSupport={Boolean(comporta.apoioFundoLiso)}
          hasVerticalWallHingeA={Boolean(comporta.articulacaoParedeVerticalA)}
        />
      </div>

      {/* Floating Details Panel */}
      {showDetails && analyzedResults && (
        <Memorial 
          analyzedResults={analyzedResults} 
          onClose={() => setShowDetails(false)} 
          gateInclination={gateInclination}
          gateShape={gateShape}
          config={config}
        />
      )}
    </div>
  );
};
