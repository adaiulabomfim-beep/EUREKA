import React, { useState, useEffect, useMemo } from 'react';
import {
  TipoBarragem,
  SistemaUnidadesBarragem,
  ConfiguracaoSimulacaoBarragem,
  ResultadoSimulacaoBarragem,
} from '../dominio/tipos';
import { DAM_PRESETS } from '../dominio/presets';
import { simularBarragem } from '../calculos/simulador';
import { identificarLadosHidraulicos } from '../calculos/hidrostaticaSuperficieInclinada';
import { RenderizadorBarragens } from '../visual/RenderizadorBarragens';
import { registroTiposBarragem } from '../dominio/registroTipos';
import { PainelControles } from './PainelControles';
import { PainelResultados } from './PainelResultados';
import { Memorial } from './Memorial';
import { salvarNoHistorico } from '../../../../interface/historicoGerenciador';

interface DamLabProps {
  onContextUpdate?: (ctx: string) => void;
}

export const Laboratorio: React.FC<DamLabProps> = ({ onContextUpdate }) => {
  // STATE
  const [damType, setDamType] = useState<TipoBarragem>(TipoBarragem.GRAVIDADE);
  const [damHeight, setDamHeight] = useState<number>(15);
  const [damCrestWidth, setDamCrestWidth] = useState<number>(4);
  const [damBaseWidth, setDamBaseWidth] = useState<number>(12);
  const [damWidth, setDamWidth] = useState<number>(1);
  const [concreteSpecificGravity, setConcreteSpecificGravity] = useState<number>(2.4);
  const [fluidKey, setFluidKey] = useState<'agua' | 'agua20C'>('agua');
  const [inclinationAngle, setInclinationAngle] = useState<number>(90);
  const [downstreamAngle, setDownstreamAngle] = useState<number>(45);
  const [buttressAngle, setButtressAngle] = useState<number>(45);
  const [archRadius, setArchRadius] = useState<number>(30);

  const [upstreamLevel, setUpstreamLevel] = useState<number>(12);
  const [hasDownstream, setHasDownstream] = useState<boolean>(false);
  const [downstreamLevel, setDownstreamLevel] = useState<number>(5);

  const [hasMudLayer, setHasMudLayer] = useState<boolean>(false);
  const [mudHeight, setMudHeight] = useState<number>(3);
  const [mudDensity, setMudDensity] = useState<number>(1500);
  const [hasPercolation, setHasPercolation] = useState<boolean>(false);
  const [upliftFactorUp, setUpliftFactorUp] = useState<number>(1.0);
  const [upliftFactorDown, setUpliftFactorDown] = useState<number>(0.0);
  const [showTriangularMode, setShowTriangularMode] = useState<boolean>(false);
  const [unitSystem, setUnitSystem] = useState<SistemaUnidadesBarragem>('SI');
  const [activePresetKey, setActivePresetKey] = useState<string | null>(null);

  const density = fluidKey === 'agua20C' ? 9790 / 9.81 : 1000;
  const [gravity] = useState<number>(9.81);

  // UI STATE
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [analyzedResults, setAnalyzedResults] = useState<ResultadoSimulacaoBarragem | null>(null);

  // LOGIC
  const handleDamTypeChange = (newType: TipoBarragem) => {
    setActivePresetKey(null);
    setShowTriangularMode(false);
    setDamType(newType);
    const defaults = registroTiposBarragem[newType].getDefaults(damHeight);
    setInclinationAngle(defaults.inclinationAngle);
    if (defaults.downstreamAngle !== undefined) setDownstreamAngle(defaults.downstreamAngle);
    setDamBaseWidth(defaults.damBaseWidth);
    setDamCrestWidth(defaults.damCrestWidth);
    if (defaults.buttressAngle !== undefined) setButtressAngle(defaults.buttressAngle);
  };

  const loadPreset = (key: string) => {
    const preset = DAM_PRESETS[key];
    if (!preset) return;
    setActivePresetKey(key);
    setDamType(preset.damType);
    setDamHeight(preset.damHeight);
    setDamBaseWidth(preset.damBaseWidth);
    setDamCrestWidth(preset.damCrestWidth);
    setDamWidth(preset.damWidth ?? 1);
    setConcreteSpecificGravity(preset.concreteSpecificGravity ?? 2.4);
    setFluidKey(preset.fluidKey ?? 'agua');
    setInclinationAngle(preset.inclinationAngle);
    if (preset.downstreamAngle !== undefined) setDownstreamAngle(preset.downstreamAngle);
    if (preset.buttressAngle !== undefined) setButtressAngle(preset.buttressAngle);
    if (preset.archRadius !== undefined) setArchRadius(preset.archRadius);
    setUpstreamLevel(preset.upstreamLevel);
    setHasDownstream(preset.hasDownstream);
    setDownstreamLevel(preset.downstreamLevel);
    setHasMudLayer(!!preset.hasMudLayer);
    setMudHeight(preset.mudHeight ?? 0);
    setMudDensity(preset.mudDensity ?? 1500);
    setHasPercolation(!!preset.hasPercolation);
    setUpliftFactorUp(preset.upliftFactorUp ?? 1.0);
    setUpliftFactorDown(preset.upliftFactorDown ?? 0.0);
    setShowTriangularMode(!!preset.showTriangularMode);
    setUnitSystem(preset.unitSystem ?? 'SI');
  };

  const resetDefaults = () => {
    setActivePresetKey(null);
    setDamType(TipoBarragem.GRAVIDADE);
    setDamHeight(15);
    setDamBaseWidth(12);
    setDamCrestWidth(4);
    setDamWidth(1);
    setConcreteSpecificGravity(2.4);
    setFluidKey('agua');
    setInclinationAngle(90);
    setDownstreamAngle(45);
    setButtressAngle(45);
    setArchRadius(30);
    setUpstreamLevel(12);
    setHasDownstream(false);
    setDownstreamLevel(5);
    setHasMudLayer(false);
    setMudHeight(3);
    setMudDensity(1500);
    setHasPercolation(false);
    setUpliftFactorUp(1.0);
    setUpliftFactorDown(0.0);
    setShowTriangularMode(false);
    setUnitSystem('SI');
    setAnalyzedResults(null);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (upstreamLevel > damHeight) setUpstreamLevel(damHeight);
      if (downstreamLevel > damHeight) setDownstreamLevel(damHeight);
      if (mudHeight > upstreamLevel) setMudHeight(upstreamLevel);
    }, 1200);
    return () => clearTimeout(timer);
  }, [damHeight, upstreamLevel, downstreamLevel, mudHeight]);

  const safeUp = (typeof upstreamLevel !== 'number' || isNaN(upstreamLevel)) ? 0 : upstreamLevel;
  const safeDown = (typeof downstreamLevel !== 'number' || isNaN(downstreamLevel)) ? 0 : downstreamLevel;
  const safeH = (typeof damHeight !== 'number' || isNaN(damHeight)) ? 15 : damHeight;
  const safeMudH = (typeof mudHeight !== 'number' || isNaN(mudHeight)) ? 0 : mudHeight;

  const maxWaterLevel = safeH;

  const effectiveUpstreamLevel = Math.min(safeUp, safeH);
  const effectiveDownstreamLevel = hasDownstream ? Math.min(safeDown, safeH) : 0;
  const effectiveMudHeight = hasMudLayer ? Math.min(Math.max(0, safeMudH), effectiveUpstreamLevel) : 0;

  const effectiveBaseWidth = useMemo(() => {
    if (damType !== TipoBarragem.TERRA_ENROCAMENTO) return damBaseWidth;
    const radUp = (inclinationAngle * Math.PI) / 180;
    const radDown = (downstreamAngle * Math.PI) / 180;
    const dxUp = inclinationAngle === 90 ? 0 : damHeight / Math.tan(radUp);
    const dxDown = downstreamAngle === 90 ? 0 : damHeight / Math.tan(radDown);
    return parseFloat((dxUp + damCrestWidth + dxDown).toFixed(2));
  }, [damType, damBaseWidth, inclinationAngle, downstreamAngle, damHeight, damCrestWidth]);

  const config: ConfiguracaoSimulacaoBarragem = {
    damType,
    damHeight,
    damBaseWidth: effectiveBaseWidth,
    damCrestWidth,
    damWidth,
    concreteSpecificGravity: showTriangularMode ? concreteSpecificGravity : undefined,
    fluidKey,
    inclinationAngle,
    downstreamAngle,
    buttressAngle,
    archRadius,
    upstreamLevel: effectiveUpstreamLevel,
    downstreamLevel: effectiveDownstreamLevel,
    hasMudLayer,
    mudHeight: effectiveMudHeight,
    mudDensity,
    hasPercolation,
    upliftFactorUp,
    upliftFactorDown,
    showTriangularMode,
    density,
    gravity,
    unitSystem,
  };

  const liveResults = useMemo(
    () => simularBarragem(config),
    [
      damType,
      damHeight,
      effectiveBaseWidth,
      damCrestWidth,
      damWidth,
      concreteSpecificGravity,
      fluidKey,
      inclinationAngle,
      downstreamAngle,
      buttressAngle,
      archRadius,
      effectiveUpstreamLevel,
      effectiveDownstreamLevel,
      hasMudLayer,
      effectiveMudHeight,
      mudDensity,
      hasPercolation,
      upliftFactorUp,
      upliftFactorDown,
      showTriangularMode,
      density,
      gravity,
      unitSystem,
    ]
  );

  // Quando o usuário alterna Percolação (com/sem) e já analisou, atualiza analyzedResults instantaneamente
  useEffect(() => {
    setAnalyzedResults((prev) => (prev ? liveResults : null));
  }, [hasPercolation, upliftFactorUp, upliftFactorDown]);

  // Se mudar geometria/fluido, exige novo clique em Analisar (exceto quando acabado de atualizar percolação)
  const geomSignature = `${damType}-${damHeight}-${effectiveBaseWidth}-${damCrestWidth}-${damWidth}-${concreteSpecificGravity}-${fluidKey}-${inclinationAngle}-${downstreamAngle}-${buttressAngle}-${archRadius}-${effectiveUpstreamLevel}-${effectiveDownstreamLevel}-${hasMudLayer}-${effectiveMudHeight}-${mudDensity}-${unitSystem}`;
  useEffect(() => {
    setAnalyzedResults(null);
  }, [geomSignature]);

  const handleCalculate = () => {
    setAnalyzedResults(liveResults);
    if (liveResults) {
      const st = liveResults.stabilityData;
      const isKgf = unitSystem === 'TECNICO_KGF';
      const fmtF = (valN: number) =>
        isKgf
          ? `${(Math.abs(valN) / gravity).toFixed(1)} kgf/m`
          : `${(Math.abs(valN) / 1000).toFixed(2)} kN/m`;

      salvarNoHistorico({
        modulo: 'barragens',
        moduloNome: 'Barragens',
        titulo: activePresetKey ? DAM_PRESETS[activePresetKey].title : `Barragem ${damType} (H=${damHeight}m)`,
        parametros: {
          'Tipo': damType,
          'Altura (m)': damHeight,
          'Largura Base (m)': liveResults.normalizedInputs.damBaseWidth,
          'Largura Crista (m)': damCrestWidth,
          ...(damWidth > 1 ? { 'Largura Longitudinal (m)': damWidth } : {}),
          'Nível Montante (m)': effectiveUpstreamLevel,
          ...(hasDownstream ? { 'Nível Jusante (m)': effectiveDownstreamLevel } : {}),
          ...(hasMudLayer ? { 'Camada de Lama (m)': effectiveMudHeight, 'ρ Lama (kg/m³)': mudDensity } : {}),
          ...(hasPercolation ? { 'Percolação / Subpressão': `Ativa (kB=${(upliftFactorUp * 100).toFixed(0)}%)` } : {}),
        },
        resultados: {
          empuxo: st?.analisePontoC && (showTriangularMode || damWidth > 1)
            ? st.analisePontoC.F_R_total
            : liveResults.forceData.FR_net,
          empuxoFormatado: st?.analisePontoC && (showTriangularMode || damWidth > 1)
            ? `${st.analisePontoC.F_R_total.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} N (${fmtF(liveResults.forceData.FR_net)})`
            : fmtF(liveResults.forceData.FR_net),
          peso: st?.analisePontoC && (showTriangularMode || damWidth > 1) ? st.analisePontoC.W_total : st?.weight,
          pesoFormatado: st
            ? st.analisePontoC && (showTriangularMode || damWidth > 1)
              ? `${st.analisePontoC.W_total.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} N`
              : fmtF(st.weight)
            : undefined,
          centroPressao: `${liveResults.forceData.y_cp_net.toFixed(2)} m (do fundo)`,
          segurancaOuStatus: st
            ? st.isArchDam
              ? `Efeito de Arco | N = ${fmtF(st.archThrust ?? 0)}`
              : showTriangularMode && st.analisePontoC
              ? `M_C = ${Math.abs(st.analisePontoC.M_hidro_C_total).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} N·m (Anti-horário — Não tomba)`
              : `FS Tomb: ${st.fs_tomb.toFixed(2)} | FS Desl: ${st.fs_desl.toFixed(2)}`
            : undefined,
        },
      });
    }
  };

  const contextString = useMemo(() => {
    const presetTitle = activePresetKey && DAM_PRESETS[activePresetKey] ? DAM_PRESETS[activePresetKey].title : null;
    const isAnalisado = Boolean(analyzedResults);
    const activeRes = analyzedResults ?? liveResults;
    const fd = activeRes.forceData;
    const lados = identificarLadosHidraulicos(fd, effectiveUpstreamLevel, effectiveDownstreamLevel);
    const isKgf = unitSystem === 'TECNICO_KGF';

    const fmtForcePerM = (valN: number) =>
      isKgf
        ? `${(valN / gravity).toFixed(1)} kgf/m (${valN.toFixed(0)} N/m)`
        : `${(valN / 1000).toFixed(2)} kN/m (${valN.toFixed(0)} N/m)`;

    const headerParts = [
      'Lab Hidrostática - Barragens',
      presetTitle ? `Cenário: ${presetTitle}` : `Tipo: ${damType}`,
      `Status: ${isAnalisado ? 'Analisado' : 'Aguardando Análise'}`,
      `Unidades: ${isKgf ? 'Técnico (kgf/m)' : 'SI (N, kN, Pa)'}`,
    ];

    const geomParts = [
      `Geometria: H=${damHeight}m, Base=${activeRes.normalizedInputs.damBaseWidth}m, Crista=${damCrestWidth}m, Largura longitudinal b=${damWidth}m, θ_esq=${fd.thetaUp.toFixed(2)}°, θ_dir=${fd.thetaDown.toFixed(2)}°, d_concreto=${concreteSpecificGravity}`,
      damType === TipoBarragem.ARCO ? `R_arco=${archRadius}m` : '',
    ].filter(Boolean);

    const fluidDesc =
      fluidKey === 'agua20C'
        ? 'Água 20°C (ρ=997.96 kg/m³, γ=9790 N/m³)'
        : `Água padrão (ρ=${density} kg/m³, γ=${(density * gravity).toFixed(1)} N/m³)`;

    const sidesDesc = lados.temDoisLados && lados.jusante
      ? `DISPOSIÇÃO: DOIS LADOS COM ÁGUA (faces opostas) | Montante (${lados.montante.ladoRotulo}, θ=${lados.montante.theta.toFixed(1)}°, nível=${lados.montante.nivelAgua.toFixed(2)}m, empurra ${lados.montante.sentidoTexto}) | Jusante (${lados.jusante.ladoRotulo}, θ=${lados.jusante.theta.toFixed(1)}°, nível=${lados.jusante.nivelAgua.toFixed(2)}m, empurra ${lados.jusante.sentidoTexto})`
      : `DISPOSIÇÃO: ÁGUA EM UMA FACE | Montante (${lados.montante.ladoRotulo}, θ=${lados.montante.theta.toFixed(1)}°, nível=${lados.montante.nivelAgua.toFixed(2)}m, empurra ${lados.montante.sentidoTexto}) | Jusante: seco (0.00m)`;

    const extrasDesc = [
      `Fluido: ${fluidDesc}`,
      `Camada de lama no fundo: ${hasMudLayer ? `SIM (h_lama=${effectiveMudHeight}m, ρ_lama=${mudDensity} kg/m³ sob a água)` : 'NÃO'}`,
      `Percolação/Subpressão na base: ${hasPercolation ? `SIM (k_mont=${upliftFactorUp}, k_jus=${upliftFactorDown})` : 'NÃO'}`,
    ];

    if (!analyzedResults) {
      return [...headerParts, ...geomParts, sidesDesc, ...extrasDesc, 'Resultados: Ainda não calculados (clique em Analisar para gerar os valores determinísticos).'].join(' | ');
    }

    const resParts: string[] = [];
    const mont = lados.montante;
    resParts.push(
      `E_mont (${mont.ladoRotulo}): FR=${fmtForcePerM(mont.res.FR)}, FH=${fmtForcePerM(mont.res.FH)}, FV=${fmtForcePerM(mont.res.FV)}, s_CP=${mont.res.s_cp.toFixed(3)}m (desde a sup. livre ao longo da face), h_CP=${mont.res.h_cp.toFixed(3)}m, y_CP_base=${mont.res.y_cp.toFixed(3)}m, p_base=${(mont.res.p_bot / 1000).toFixed(2)} kPa`
    );

    if (mont.res.mudLayer) {
      const m = mont.res.mudLayer;
      resParts.push(
        `Camadas Montante: Água acima h=${m.waterHeight.toFixed(2)}m -> F_água=${fmtForcePerM(m.F_water)} (y_CP=${m.y_cp_water.toFixed(3)}m); Lama h=${m.mudHeight.toFixed(2)}m -> F_lama=${fmtForcePerM(m.F_mud)} (y_CP=${m.y_cp_mud.toFixed(3)}m), p_interface=${(m.p_interface / 1000).toFixed(2)} kPa`
      );
    }

    if (lados.temDoisLados && lados.jusante) {
      const jus = lados.jusante;
      resParts.push(
        `E_jus (${jus.ladoRotulo}): FR=${fmtForcePerM(jus.res.FR)}, FH=${fmtForcePerM(jus.res.FH)}, FV=${fmtForcePerM(jus.res.FV)}, s_CP=${jus.res.s_cp.toFixed(3)}m, y_CP_base=${jus.res.y_cp.toFixed(3)}m`
      );
    }

    const netDir = fd.FH_net >= 0 ? 'Esquerda→Direita' : 'Direita→Esquerda';
    resParts.push(
      `Resultante Líquida: FR_net=${fmtForcePerM(Math.abs(fd.FR_net))}, FH_net=${fmtForcePerM(Math.abs(fd.FH_net))} (${netDir}), FV_net=${fmtForcePerM(fd.FV_net)}, y_CP_liq=${fd.y_cp_net.toFixed(3)}m (do fundo)`
    );

    const st = analyzedResults.stabilityData;
    if (st) {
      if (st.isArchDam) {
        resParts.push(`Efeito de Arco: Esforço circunferencial N=${fmtForcePerM(st.archThrust ?? 0)}`);
      } else {
        resParts.push(
          `Estabilidade: W=${(st.weight / 1000).toFixed(2)} kN/m (x_CG=${st.x_cg.toFixed(2)}m), FS_tomb=${st.fs_tomb.toFixed(2)}, FS_desl=${st.fs_desl.toFixed(2)}, excentricidade e=${st.e.toFixed(3)}m`
        );
      }
      if (st.analisePontoC) {
        const pc = st.analisePontoC;
        resParts.push(
          `Análise Ponto C (b=${pc.larguraLongitudinal}m): F_R_total=${(pc.F_R_total / 1e6).toFixed(3)} MN, M_hidro_C=${(pc.M_hidro_C_total / 1e6).toFixed(3)} MN·m (${pc.sentidoMomentoHidro}), W_total=${(pc.W_total / 1e6).toFixed(3)} MN, M_W_C=${(pc.M_W_C_total / 1e6).toFixed(3)} MN·m, FS_tomb_sem_perc=${pc.fs_tomb_sem_percolacao.toFixed(2)}, U_total=${(pc.subpressao.U_total / 1e6).toFixed(3)} MN, M_U_C=${(pc.subpressao.M_U_C_total / 1e6).toFixed(3)} MN·m, FS_tomb_com_perc=${pc.fs_tomb_com_percolacao.toFixed(2)}`
        );
      }
    }

    return [...headerParts, ...geomParts, sidesDesc, ...extrasDesc, ...resParts].join(' | ');
  }, [
    activePresetKey,
    analyzedResults,
    liveResults,
    unitSystem,
    damType,
    damHeight,
    damCrestWidth,
    damWidth,
    concreteSpecificGravity,
    archRadius,
    fluidKey,
    density,
    gravity,
    effectiveUpstreamLevel,
    effectiveDownstreamLevel,
    hasMudLayer,
    effectiveMudHeight,
    mudDensity,
    hasPercolation,
    upliftFactorUp,
    upliftFactorDown,
  ]);

  useEffect(() => {
    if (onContextUpdate) {
      onContextUpdate(contextString);
    }
  }, [contextString, onContextUpdate]);

  const exportData = {
    tipo: 'barragens',
    geometria: activePresetKey ? DAM_PRESETS[activePresetKey].title : `Barragem ${damType}`,
    dimensoes: {
      altura: damHeight,
      larguraBase: liveResults.normalizedInputs.damBaseWidth,
      larguraCrista: damCrestWidth,
      larguraLongitudinal: damWidth,
      inclinacao: inclinationAngle,
      nivelMontante: effectiveUpstreamLevel,
      nivelJusante: effectiveDownstreamLevel,
      ...(hasMudLayer ? { alturaLama: effectiveMudHeight, densidadeLama: mudDensity } : {}),
    },
    empuxo: analyzedResults ? analyzedResults.forceData.FR_net : 0,
    peso: analyzedResults && analyzedResults.stabilityData ? analyzedResults.stabilityData.weight : 0,
    volumeDeslocado: analyzedResults ? 1 : 0,
    alturaSubmersa: effectiveUpstreamLevel,
    isAnalyzed: !!analyzedResults,
    analyzedResults: analyzedResults,
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-1 lg:min-h-0 lg:overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] gap-6 lg:flex-1 lg:h-full lg:min-h-0 lg:overflow-hidden">
        {/* --- LEFT SIDEBAR: CONTROLS --- */}
        <PainelControles
          damType={damType}
          setDamType={handleDamTypeChange}
          inclinationAngle={inclinationAngle}
          setInclinationAngle={setInclinationAngle}
          downstreamAngle={downstreamAngle}
          setDownstreamAngle={setDownstreamAngle}
          buttressAngle={buttressAngle}
          setButtressAngle={setButtressAngle}
          archRadius={archRadius}
          setArchRadius={setArchRadius}
          damHeight={damHeight}
          setDamHeight={setDamHeight}
          damBaseWidth={damBaseWidth}
          setDamBaseWidth={setDamBaseWidth}
          damCrestWidth={damCrestWidth}
          setDamCrestWidth={setDamCrestWidth}
          damWidth={damWidth}
          setDamWidth={setDamWidth}
          concreteSpecificGravity={concreteSpecificGravity}
          setConcreteSpecificGravity={(val) => {
            setConcreteSpecificGravity(val);
            setShowTriangularMode(true);
          }}
          fluidKey={fluidKey}
          setFluidKey={setFluidKey}
          upstreamLevel={upstreamLevel}
          setUpstreamLevel={setUpstreamLevel}
          hasDownstream={hasDownstream}
          setHasDownstream={setHasDownstream}
          downstreamLevel={downstreamLevel}
          setDownstreamLevel={setDownstreamLevel}
          hasMudLayer={hasMudLayer}
          setHasMudLayer={setHasMudLayer}
          mudHeight={mudHeight}
          setMudHeight={setMudHeight}
          mudDensity={mudDensity}
          setMudDensity={setMudDensity}
          hasPercolation={hasPercolation}
          setHasPercolation={setHasPercolation}
          upliftFactorUp={upliftFactorUp}
          setUpliftFactorUp={setUpliftFactorUp}
          upliftFactorDown={upliftFactorDown}
          setUpliftFactorDown={setUpliftFactorDown}
          showTriangularMode={showTriangularMode}
          unitSystem={unitSystem}
          setUnitSystem={setUnitSystem}
          maxWaterLevel={maxWaterLevel}
          presets={DAM_PRESETS}
          activePresetKey={activePresetKey}
          loadPreset={loadPreset}
          onResetDefaults={resetDefaults}
        />

        {/* --- CENTER: SCENE --- */}
        <div
          id="areaSimulacao"
          data-simulacao={JSON.stringify(exportData)}
          className="lg:col-span-6 relative bg-white rounded-3xl border border-blue-100/50 shadow-2xl shadow-blue-200/20 overflow-hidden flex flex-col h-[500px] lg:h-full lg:max-h-full lg:min-h-0"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 z-20"></div>
          <RenderizadorBarragens
            key={damType}
            damType={damType}
            damHeight={damHeight}
            damBaseWidth={effectiveBaseWidth}
            damCrestWidth={damCrestWidth}
            damWidth={damWidth}
            inclinationAngle={inclinationAngle}
            downstreamAngle={downstreamAngle}
            buttressAngle={buttressAngle}
            archRadius={archRadius}
            upstreamLevel={effectiveUpstreamLevel}
            downstreamLevel={effectiveDownstreamLevel}
            hasMudLayer={hasMudLayer}
            mudHeight={effectiveMudHeight}
            mudDensity={mudDensity}
            hasPercolation={hasPercolation}
            upliftFactorUp={upliftFactorUp}
            upliftFactorDown={upliftFactorDown}
            showTriangularMode={showTriangularMode}
            unitSystem={unitSystem}
            gravity={gravity}
            force={analyzedResults ? analyzedResults.forceData.FR_net : 0}
            forceH={analyzedResults ? analyzedResults.forceData.FH_net : 0}
            forceV={analyzedResults ? analyzedResults.forceData.FV_net : 0}
            s_cp={analyzedResults ? analyzedResults.forceData.s_cp_net : 0}
            y_cp={analyzedResults ? analyzedResults.forceData.y_cp_net : 0}
            up={analyzedResults ? analyzedResults.forceData.up : undefined}
            down={analyzedResults ? analyzedResults.forceData.down : undefined}
            stability={analyzedResults ? analyzedResults.stabilityData : undefined}
            isAnalyzed={!!analyzedResults}
            onCalculate={handleCalculate}
            onReset={() => setAnalyzedResults(null)}
          />
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-200/50 to-transparent pointer-events-none"></div>
        </div>

        {/* --- RIGHT SIDEBAR: RESULTS --- */}
        <PainelResultados
          analyzedResults={analyzedResults}
          showDetails={showDetails}
          setShowDetails={setShowDetails}
          unitSystem={unitSystem}
          gravity={gravity}
          hasPercolation={hasPercolation}
          setHasPercolation={setHasPercolation}
          showTriangularMode={showTriangularMode}
        />
      </div>

      {/* Floating Details Panel */}
      <Memorial
        showDetails={showDetails}
        setShowDetails={setShowDetails}
        analyzedResults={analyzedResults}
        density={density}
        gravity={gravity}
        unitSystem={unitSystem}
        enunciado={activePresetKey ? DAM_PRESETS[activePresetKey]?.enunciado : undefined}
      />
    </div>
  );
};
