import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Anchor, Waves, BookOpen, GraduationCap, Mountain, FileText, Compass, History, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ImmersedBodiesLab } from './modulos/corpos-imersos';
import { DamLab } from './modulos/empuxo-em-superficies/barragens';
import { GatePressureLab } from './modulos/empuxo-em-superficies/pressao-em-comportas';
import { TheoryReference } from './interface/ReferenciaTeorica';
import { ChatBot } from './interface/ChatBot';
import { PaginaInicial } from './interface/PaginaInicial';
import { SimulationMode } from './types';
import { iniciarTourGuiado } from './interface/TutorOnboarding';
import { PainelHistorico } from './interface/PainelHistorico';
import { obterHistorico, EVENTO_HISTORICO_ATUALIZADO } from './interface/historicoGerenciador';
import { SeletorTema } from './interface/SeletorTema';
import { validarExportacaoAtividadeAprendizagem } from './src/utils/exportacao/validarAtividadeAprendizagem';
import { ModalPrivacidadeESobre, AbaModalInstitucional } from './interface/ModalPrivacidadeESobre';
import { usuarioAceitouTermo } from './interface/termoCiencia';

const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [currentMode, setCurrentMode] = useState<SimulationMode>(SimulationMode.IMMERSED_BODIES);
  const [simulationContext, setSimulationContext] = useState<string>('');
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [numHistorico, setNumHistorico] = useState<number>(0);
  const [infoModal, setInfoModal] = useState<{
    isOpen: boolean;
    tab: AbaModalInstitucional;
  }>({ isOpen: false, tab: 'sobre' });
  const [blockedActivityModal, setBlockedActivityModal] = useState<{
    titulo: string;
    orientacao: string;
  } | null>(null);

  const handleStartPlatform = () => {
    if (!usuarioAceitouTermo()) return;
    setHasStarted(true);
  };

  const handleSelectMode = (mode: SimulationMode) => {
    if (mode !== currentMode) {
      setSimulationContext('');
      setCurrentMode(mode);
    }
  };

  useEffect(() => {
    setNumHistorico(obterHistorico().length);
    const handleAtualizado = (e: any) => {
      setNumHistorico(e.detail ? e.detail.length : obterHistorico().length);
    };
    window.addEventListener(EVENTO_HISTORICO_ATUALIZADO as any, handleAtualizado);
    return () => {
      window.removeEventListener(EVENTO_HISTORICO_ATUALIZADO as any, handleAtualizado);
    };
  }, []);

  useEffect(() => {
    if (hasStarted) {
      // Inicia automaticamente na primeira vez que o laboratório for carregado
      const timer = setTimeout(() => {
        iniciarTourGuiado(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [hasStarted]);

  return (
    <>
      <AnimatePresence mode="wait">
        {!hasStarted ? (
          <motion.div key="landing" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }}>
            <PaginaInicial
              onStart={handleStartPlatform}
              onOpenInfo={(tab) => setInfoModal({ isOpen: true, tab })}
            />
          </motion.div>
        ) : (
          <motion.div
            key="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className={`${currentMode !== SimulationMode.THEORY ? 'lg:h-screen lg:max-h-screen lg:overflow-hidden' : ''} min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-slate-100 to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 font-sans text-slate-900 dark:text-slate-100 selection:bg-blue-100 dark:selection:bg-blue-900 selection:text-blue-900 dark:selection:text-blue-200 transition-colors duration-300`}
          >
            {/* Header */}
            <header className="bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-500 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 text-white shadow-lg sticky top-0 z-50 border-b border-transparent dark:border-slate-800 transition-colors duration-300 shrink-0">
              <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 dark:bg-white/10 p-2 rounded-xl backdrop-blur-md border border-white/10 shadow-inner">
                    <Waves className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-black tracking-tight leading-none text-white drop-shadow-sm">
                      FENÔMENOS DE TRANSPORTE
                    </h1>
                    <p className="text-white/80 dark:text-slate-400 text-[9px] uppercase tracking-[0.2em] font-bold mt-1">
                      HIDROSTÁTICA E EMPUXO
                    </p>
                  </div>
                </div>

                {/* Bloco da direita: Identificação Acadêmica */}
                <div className="flex items-center">
                  <div className="hidden md:flex flex-col items-end gap-1 text-right">
                    <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-white/90">
                      PROF. DAVI SANTIAGO AQUINO
                    </p>
                    <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.2em] text-white/70 font-bold">
                      <GraduationCap className="w-3 h-3" />
                      <span>
                        IFBA <span className="mx-1">•</span> CAMPUS EUNÁPOLIS
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </header>

            {/* Navigation Tabs */}
            <div className="bg-white/75 dark:bg-slate-900/85 backdrop-blur-md border-b border-blue-100/70 dark:border-slate-800 shadow-sm z-40 sticky top-16 transition-colors duration-300 shrink-0">
              <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center py-2">
                  <nav id="tour-nav-modos" data-tour="nav-modos" className="flex space-x-2 overflow-x-auto custom-scrollbar pr-4" aria-label="Tabs">
                    <button
                      onClick={() => handleSelectMode(SimulationMode.IMMERSED_BODIES)}
                    className={`
                      flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest transition-all duration-300 whitespace-nowrap
                      ${
                        currentMode === SimulationMode.IMMERSED_BODIES
                          ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 shadow-sm border border-blue-100 dark:border-blue-800/80'
                          : 'bg-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 border border-transparent'
                      }
                    `}
                  >
                    <Anchor className="w-4 h-4" />
                    Corpos Imersos
                  </button>

                  <button
                    onClick={() => handleSelectMode(SimulationMode.DAM_HYDROLOGY)}
                    className={`
                      flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest transition-all duration-300 whitespace-nowrap
                      ${
                        currentMode === SimulationMode.DAM_HYDROLOGY
                          ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 shadow-sm border border-blue-100 dark:border-blue-800/80'
                          : 'bg-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 border border-transparent'
                      }
                    `}
                  >
                    <Mountain className="w-4 h-4" />
                    Barragens
                  </button>

                  <button
                    onClick={() => handleSelectMode(SimulationMode.GATE_PRESSURE)}
                    className={`
                      flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest transition-all duration-300 whitespace-nowrap
                      ${
                        currentMode === SimulationMode.GATE_PRESSURE
                          ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 shadow-sm border border-blue-100 dark:border-blue-800/80'
                          : 'bg-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 border border-transparent'
                      }
                    `}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Comportas
                  </button>

                  <button
                    onClick={() => handleSelectMode(SimulationMode.THEORY)}
                    className={`
                      flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest transition-all duration-300 whitespace-nowrap
                      ${
                        currentMode === SimulationMode.THEORY
                          ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 shadow-sm border border-blue-100 dark:border-blue-800/80'
                          : 'bg-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 border border-transparent'
                      }
                    `}
                  >
                    <BookOpen className="w-4 h-4" />
                    Fundamentos Teóricos
                  </button>
                </nav>
                  
                  <div className="relative flex items-center gap-2 z-50 flex-shrink-0">
                    <SeletorTema />

                    <button
                      title="Reiniciar Tour Guiado do Laboratório"
                      onClick={() => iniciarTourGuiado(true)}
                      id="tour-btn-iniciar"
                      className="flex-shrink-0 flex items-center justify-center w-auto px-4 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 transition-colors border border-indigo-200/80 dark:border-indigo-800/80 shadow-sm gap-2 font-bold text-xs uppercase active:scale-95"
                    >
                      <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-spin-slow" /> Tour Guiado
                    </button>

                    <button
                      id="tour-btn-exportar"
                      data-tour="exportar"
                      title="Opções de Exportação"
                      onClick={() => {
                        const el = document.getElementById('export-dropdown');
                        if (el) {
                          const isVisible = el.style.display === 'block';
                          el.style.display = isVisible ? 'none' : 'block';
                          if (!isVisible) {
                            // Close on outside click
                            const closeHandler = (e: MouseEvent) => {
                              if (!(e.target as Element)?.closest?.('#export-dropdown') && !(e.target as Element)?.closest?.('[title="Opções de Exportação"]')) {
                                el.style.display = 'none';
                                document.removeEventListener('click', closeHandler);
                              }
                            };
                            setTimeout(() => document.addEventListener('click', closeHandler), 0);
                          }
                        }
                      }}
                      className="flex-shrink-0 flex items-center justify-center w-auto px-4 h-10 rounded-full bg-blue-50 dark:bg-slate-800/90 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-slate-700 transition-colors border border-blue-200 dark:border-slate-700 shadow-sm gap-2 font-bold text-xs uppercase"
                    >
                      <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Exportar Relatório
                    </button>
                    <div id="export-dropdown" style={{ display: 'none' }} className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-xl overflow-hidden z-50">
                      {(() => {
                        const validateAndGetSimulacao = () => {
                          const container = document.getElementById("areaSimulacao");
                          if (!container || !container.dataset.simulacao) {
                            alert("Ative a aba de uma simulação antes de exportar.");
                            return null;
                          }
                          const data = JSON.parse(container.dataset.simulacao);
                          // Validação rigorosa
                          if (data.empuxo === 0 && data.peso === 0 && data.volumeDeslocado === 0 && data.tipo === 'corpos-imersos') {
                            alert("Execute uma simulação válida ativamente ajustando um parâmetro, antes de exportar! Valores atuais não podem ser nulos.");
                            return null;
                          }
                          return data;
                        };

                        const closeMenu = () => {
                          const el = document.getElementById('export-dropdown');
                          if (el) el.style.display = 'none';
                        };

                        return (
                          <>
                            <button
                              onClick={() => {
                                closeMenu();
                                const data = validateAndGetSimulacao();
                                if (!data) return;
                                const validacao = validarExportacaoAtividadeAprendizagem(data);
                                if (!validacao.permitido) {
                                  setBlockedActivityModal({
                                    titulo: validacao.titulo,
                                    orientacao: validacao.orientacao,
                                  });
                                  return;
                                }
                                import('./src/utils/exportacao').then(m => m.gerarPDFAtividadeAprendizagem(data));
                              }}
                              className="w-full flex items-center gap-2.5 text-left px-4 py-3 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 whitespace-nowrap"
                            >
                              <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                              <span>Atividade de Aprendizagem</span>
                            </button>
                            <button
                              onClick={() => {
                                closeMenu();
                                const data = validateAndGetSimulacao();
                                if (data) import('./src/utils/exportacao').then(m => m.gerarPDFMaterialEstudo(data));
                              }}
                              className="w-full flex items-center gap-2.5 text-left px-4 py-3 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-200 whitespace-nowrap"
                            >
                              <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                              <span>Material de Estudo</span>
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Main Content Area */}
            <main className={`flex-1 max-w-full w-full mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-1 ${currentMode !== SimulationMode.THEORY ? 'lg:flex lg:flex-col lg:min-h-0 lg:overflow-hidden' : 'py-8'}`}>
              <div className={`animate-in fade-in slide-in-from-bottom-4 duration-500 ${currentMode !== SimulationMode.THEORY ? 'lg:flex-1 lg:min-h-0 lg:flex lg:flex-col' : ''}`}>
                {/* Section Title */}
                <div className="mb-2.5 flex flex-col gap-0.5 shrink-0">
                  <h2 className="text-lg md:text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-700 dark:from-blue-400 dark:to-cyan-400 uppercase drop-shadow-sm">
                    {currentMode === SimulationMode.IMMERSED_BODIES && 'Princípio de Arquimedes'}
                    {currentMode === SimulationMode.DAM_HYDROLOGY && 'Geometria e Análise de Barragens'}
                    {currentMode === SimulationMode.GATE_PRESSURE && 'Forças Hidrostáticas em Superfícies'}
                    {currentMode === SimulationMode.THEORY && 'Fundamentos Teóricos'}
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm font-medium tracking-wide">
                    {currentMode === SimulationMode.IMMERSED_BODIES &&
                      'Simule flutuação, equilíbrio e submersão.'}
                    {currentMode === SimulationMode.DAM_HYDROLOGY && 'Análise do reservatório e geometria da barragem.'}
                    {currentMode === SimulationMode.GATE_PRESSURE &&
                      'Distribuição de pressão e força resultante em superfícies.'}
                    {currentMode === SimulationMode.THEORY &&
                      'Fundamentos teóricos e fórmulas essenciais.'}
                  </p>
                </div>

                {currentMode === SimulationMode.IMMERSED_BODIES && <ImmersedBodiesLab onContextUpdate={setSimulationContext} />}
                {currentMode === SimulationMode.DAM_HYDROLOGY && <DamLab onContextUpdate={setSimulationContext} />}
                {currentMode === SimulationMode.GATE_PRESSURE && <GatePressureLab onContextUpdate={setSimulationContext} />}
                {currentMode === SimulationMode.THEORY && <TheoryReference />}
              </div>
            </main>

            {/* Global Footer */}
            <footer className="w-full py-1.5 px-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center mt-auto shrink-0">
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.25em] font-bold text-slate-400 dark:text-slate-500">
                DESENVOLVIDO POR <span className="text-slate-500 dark:text-slate-400">ADAIULA FERRAZ</span>
              </p>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700 text-xs">·</span>
              <button
                type="button"
                onClick={() => setInfoModal({ isOpen: true, tab: 'sobre' })}
                className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition-colors cursor-pointer"
              >
                Sobre o EUREKA e uso de IA
              </button>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700 text-xs">·</span>
              <button
                type="button"
                onClick={() => setInfoModal({ isOpen: true, tab: 'privacidade' })}
                className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition-colors cursor-pointer"
              >
                Política de Privacidade e Dados
              </button>
            </footer>

            {/* Quick Floating Tab for History on Right Side */}
            <button
              id="tour-btn-historico"
              onClick={() => setIsHistoryOpen(true)}
              title="Abrir Histórico de Simulações"
              className="fixed right-0 top-1/2 -translate-y-1/2 z-40 bg-white/95 dark:bg-slate-900/95 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-r-0 border-blue-200 dark:border-slate-800 rounded-l-2xl shadow-xl p-2.5 flex flex-col items-center gap-1.5 transition-all hover:scale-105 group active:scale-95"
            >
              <History className="w-4 h-4 text-blue-600 dark:text-blue-400 group-hover:rotate-45 transition-transform duration-300" />
              <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider [writing-mode:vertical-lr] rotate-180">
                Histórico
              </span>
              <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] font-black flex items-center justify-center">
                {numHistorico}
              </span>
            </button>

            {/* Painel Lateral Retrátil de Histórico & Comparador */}
            <PainelHistorico
              isOpen={isHistoryOpen}
              onClose={() => setIsHistoryOpen(false)}
            />

            {/* AI ChatBot Overlay */}
            <ChatBot
              simulationContext={simulationContext}
              onOpenPrivacy={() => setInfoModal({ isOpen: true, tab: 'privacidade' })}
            />

            {/* Alerta de bloqueio exclusivo para Atividade de Aprendizagem */}
            <AnimatePresence>
              {blockedActivityModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setBlockedActivityModal(null)}
                  className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="activity-block-title"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    transition={{ duration: 0.2 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-md overflow-hidden rounded-2xl border border-blue-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl"
                  >
                    <div className="h-1.5 w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500" />

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-3">
                        <h3
                          id="activity-block-title"
                          className="text-[15px] sm:text-base font-black text-slate-800 dark:text-slate-100 leading-tight"
                        >
                          {blockedActivityModal.titulo}
                        </h3>

                        <button
                          type="button"
                          onClick={() => setBlockedActivityModal(null)}
                          aria-label="Fechar aviso"
                          className="shrink-0 -mr-1 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                        {blockedActivityModal.orientacao}
                      </p>

                      <div className="mt-5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setBlockedActivityModal(null)}
                          className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 px-5 py-2 text-xs font-black uppercase tracking-wider text-white shadow-md shadow-blue-500/20 transition-all active:scale-95"
                        >
                          Entendi
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <ModalPrivacidadeESobre
        isOpen={infoModal.isOpen}
        initialTab={infoModal.tab}
        onClose={() => setInfoModal((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  );
};

export default App;