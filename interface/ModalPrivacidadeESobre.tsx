import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Info, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TEXTO_TERMO_CIENCIA,
  TEXTO_TRANSPARENCIA_IA,
  obterRegistroAceiteTermo,
  RegistroAceiteTermo,
} from './termoCiencia';

export type AbaModalInstitucional = 'privacidade' | 'sobre';

interface ModalPrivacidadeESobreProps {
  isOpen: boolean;
  initialTab?: AbaModalInstitucional;
  onClose: () => void;
}

export const ModalPrivacidadeESobre: React.FC<ModalPrivacidadeESobreProps> = ({
  isOpen,
  initialTab = 'privacidade',
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<AbaModalInstitucional>(initialTab);
  const [registroAceite, setRegistroAceite] = useState<RegistroAceiteTermo | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setRegistroAceite(obterRegistroAceiteTermo());
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const formattedAcceptanceDate = registroAceite
    ? new Date(registroAceite.dataAceiteIso).toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-institucional-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl text-slate-800 dark:text-slate-100"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0 bg-slate-50/80 dark:bg-slate-900">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/70 border border-blue-200/70 dark:border-blue-800/70 flex items-center justify-center shrink-0">
                  {activeTab === 'privacidade' ? (
                    <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2
                    id="modal-institucional-title"
                    className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight truncate"
                  >
                    {activeTab === 'privacidade'
                      ? 'Política de Privacidade, Dados e Confiabilidade'
                      : 'Sobre o EUREKA e Uso de Inteligência Artificial'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    EUREKA · Laboratório Virtual de Hidrostática e Empuxo
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar janela"
                className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Segmented Navigation */}
            <div className="px-6 pt-4 shrink-0">
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('privacidade')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'privacidade'
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Privacidade e Confiabilidade
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('sobre')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'sobre'
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Info className="w-3.5 h-3.5" />
                  Sobre o EUREKA
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-5 space-y-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activeTab === 'privacidade' ? (
                <>
                  <section className="space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      1. Política de Privacidade e Tratamento de Dados
                    </h3>
                    <p>
                      O EUREKA adota o princípio de minimização de dados. A plataforma não exige criação de conta pessoal com senha nem armazena dados cadastrais sensíveis em servidor próprio.
                    </p>
                    <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
                      <li>
                        <strong>Armazenamento local no navegador:</strong> preferências de tema (claro/escuro), histórico das últimas 5 simulações salvas, estado do tour guiado e o registro de aceite do termo de ciência ficam armazenados exclusivamente no navegador do usuário (<code className="text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">localStorage</code>).
                      </li>
                      <li>
                        <strong>Uso do Tutor Inteligente:</strong> ao enviar uma dúvida no Tutor IA, o texto da pergunta, eventual imagem anexada voluntariamente e o resumo técnico dos parâmetros físicos da simulação ativa são transmitidos para a rota de atendimento do modelo de linguagem (<code className="text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">/api/chat</code>) apenas para gerar a resposta pedagógica, com identificador temporário de sessão (<code className="text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">sessionStorage</code>) usado para controle de taxa de requisições.
                      </li>
                      <li>
                        <strong>Boas práticas ao usuário:</strong> evite inserir informações pessoais confidenciais, documentos ou dados sensíveis nas mensagens ou imagens enviadas ao Tutor Inteligente.
                      </li>
                    </ul>
                  </section>

                  <section className="rounded-xl border border-amber-200/80 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-bold text-xs uppercase tracking-wide">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      2. Segurança e Confiabilidade das Informações
                    </div>
                    <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-100/90 leading-relaxed">
                      Os simuladores numéricos executam equações determinísticas de Hidrostática e Empuxo, mas o Tutor Inteligente utiliza modelos de Inteligência Artificial generativa que podem cometer erros de interpretação, arredondamento ou raciocínio. Sempre confira resultados críticos com livros-texto de Mecânica dos Fluidos e materiais acadêmicos de referência.
                    </p>
                  </section>

                  <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                        3. Termo de Ciência Registrado
                      </h3>
                      {registroAceite ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Aceito em {formattedAcceptanceDate} (v{registroAceite.versao})
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                          Aguardando aceite expresso no acesso inicial
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic">
                      "{TEXTO_TERMO_CIENCIA}"
                    </p>
                  </section>
                </>
              ) : (
                <>
                  <section className="space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Identificação Acadêmica
                    </h3>
                    <p>
                      O <strong>EUREKA — Laboratório Virtual de Hidrostática e Empuxo</strong> é um ambiente educacional interativo voltado ao ensino de Fenômenos de Transporte e Mecânica dos Fluidos (Corpos Imersos, Barragens, Comportas Planas e Fundamentos Teóricos), desenvolvido por <strong>Adaiula Ferraz</strong> no âmbito de Engenharia Civil (IFBA — Campus Eunápolis), sob orientação do <strong>Prof. Davi Santiago Aquino</strong>.
                    </p>
                  </section>

                  <section className="rounded-xl border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/70 dark:bg-blue-950/30 p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-blue-900 dark:text-blue-200">
                      Transparência sobre o Desenvolvimento com Apoio de Inteligência Artificial
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {TEXTO_TRANSPARENCIA_IA}
                    </p>
                  </section>

                  <section className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <p>
                      A concepção pedagógica, a seleção dos problemas de referência (como White, Fox &amp; McDonald e exercícios acadêmicos de Hidrostática), a validação das equações físicas e a revisão dos resultados são de responsabilidade da equipe acadêmica do projeto, utilizando recursos de IA apenas como ferramenta de apoio técnico ao desenvolvimento e à tutoria contextual.
                    </p>
                  </section>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex items-center justify-between gap-3 shrink-0">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                IFBA · Campus Eunápolis · Engenharia Civil
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Fechar
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
