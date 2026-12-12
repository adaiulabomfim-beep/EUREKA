import { obterDimensoesLimpas } from './formatarDadosSimulacao';

export const montarEnunciado = (simulacao) => {
  const dimensoes = obterDimensoesLimpas(simulacao);
  const densidadeObj = Number(simulacao.densidadeObjeto || 0).toLocaleString('pt-BR');
  const densidadeFluido = Number(simulacao.densidadeFluido || 0).toLocaleString('pt-BR');
  
  if (simulacao.tipo === 'comportas') {
     const altura = dimensoes.find(d => d.label.includes('Altura'))?.value || '1,00 m';
     const base = dimensoes.find(d => d.label.includes('Base') || d.label.includes('Largura'))?.value || '1,00 m';
     const inclinacao = dimensoes.find(d => d.label.includes('Inclinação'))?.value;
     const isInclined = Boolean(inclinacao && !inclinacao.startsWith('90'));
     const gFmt = Number(simulacao.gravidadeNum || simulacao.gravidade || 9.81).toLocaleString('pt-BR', {
       minimumFractionDigits: 2,
       maximumFractionDigits: 2,
     });

     const f1 = simulacao.fluidoMontante;
     const f2 = simulacao.fluidoJusante;
     const formatFluidName = (nome) => {
       if (!nome) return 'fluido';
       const trimmed = String(nome).trim();
       return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
     };

     if (f2?.ativo) {
       const geoRaw = String(simulacao.geometria || 'Comporta').replace(/^Comporta\s+/i, '').trim().toLowerCase();
       const geoFormatada = geoRaw === 'semi_circular'
         ? 'comporta semicircular'
         : geoRaw
           ? `comporta ${geoRaw}`
           : 'comporta plana';
       const f1Nome = formatFluidName(f1?.nome || 'fluido de montante');
       const f2Nome = formatFluidName(f2?.nome || 'fluido de jusante');
       const rho1Fmt = Number(f1?.densidade ?? simulacao.densidadeFluido ?? 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
       const rho2Fmt = Number(f2?.densidade ?? 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
       const n1Fmt = Number(f1?.nivel ?? simulacao.alturaSubmersa ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
       const n2Fmt = Number(f2?.nivel ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

       const massaParte = simulacao.pesoProprioAtivo && Number(simulacao.massaComporta) > 0
         ? ` homogênea de massa **${Number(simulacao.massaComporta).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} kg**,`
         : '';

       const ap = simulacao.apoios || {};
       let apoioTexto = 'em equilíbrio estático';
       if (ap.apoioFundoLiso && ap.articulacao === 'TOP') {
         apoioTexto = 'articulada no topo A e apoiada sobre um fundo liso em B';
       } else if (ap.apoioParedeLisa) {
         apoioTexto = 'articulada em B e apoiada em parede vertical lisa em A';
       } else if (ap.eixoRotacaoCentral) {
         apoioTexto = 'montada sobre eixo horizontal central de rotação';
       } else if (ap.temTirante) {
         apoioTexto = ap.articulacao === 'BOTTOM'
           ? 'articulada na base e contida por tirante'
           : 'articulada no topo e contida por tirante';
       } else if (ap.articulacao && ap.articulacao !== 'NONE') {
         apoioTexto = ap.articulacao === 'TOP' ? 'articulada no topo A' : 'articulada na base B';
       }

       const jusanteTexto = ap.resolverProfundidadeRbZero
         ? `enquanto à direita (jusante) atua **${f2Nome}** (massa específica **${rho2Fmt} kg/m³**) com profundidade **h** a determinar`
         : `enquanto à direita (jusante) atua **${f2Nome}** (massa específica **${rho2Fmt} kg/m³**) com nível de **${n2Fmt} m**`;

       const grandeza = simulacao.grandezaPedida || 'a força hidrostática resultante e as condições de equilíbrio';

       return `Uma ${geoFormatada} AB${massaParte} com comprimento ${isInclined ? 'inclinado ' : ''}**${altura}**, largura **${base}**${isInclined ? ` e inclinação de **${inclinacao}** com a horizontal` : ''}, está ${apoioTexto}. À esquerda (montante) atua **${f1Nome}** (massa específica **${rho1Fmt} kg/m³**) com profundidade de **${n1Fmt} m**, ${jusanteTexto}. Considerando a aceleração da gravidade **g = ${gFmt} m/s²**, determine **${grandeza}**.`;
     }

     if (simulacao.enunciado) {
       return String(simulacao.enunciado).replace(/\s+/g, ' ').trim();
     }

     const submersa = simulacao.alturaSubmersa ? Number(simulacao.alturaSubmersa).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : '0,00';
     const fluidoNome = formatFluidName(f1?.nome || 'fluido');
     return `Uma ${simulacao.geometria} de altura **${altura}** e largura **${base}** atua na retenção de **${fluidoNome}** de massa específica **${densidadeFluido} kg/m³**, com o nível de ${fluidoNome} a **${submersa} m**. Considerando a aceleração da gravidade **g = ${gFmt} m/s²**, determine a força hidrostática resultante e sua linha de ação.`;
  }

  if (simulacao.tipo === 'barragens') {
     const altura = dimensoes.find(d => d.label.includes('Altura'))?.value || '1,00 m';
     const crista = dimensoes.find(d => d.label.includes('Crista'))?.value || '1,00 m';
     const submersa = simulacao.alturaSubmersa ? Number(simulacao.alturaSubmersa).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : '0,00';
     return `Para uma ${simulacao.geometria} com altura total de **${altura}** e crista de **${crista}**, submetida a um nível d'água principal de **${submersa} m** (fluido com densidade **${densidadeFluido} kg/m³**). Considerando **g = 9,81 m/s²**, calcule os esforços principais, resultante, e realize a verificação de estabilidade (deslizamento e tombamento).`;
  }

  if (simulacao.tipo === 'corpos-imersos' && simulacao.inverseSpecificWeightMode) {
     const pesoStr = Number(simulacao.peso || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
     const papStr = Number(simulacao.pesoAparente ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
     const gammaFStr = Number(simulacao.pesoEspecificoFluido || 9802).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
     return `Um bloco de concreto pesa **${pesoStr} N** no ar e 'pesa' apenas **${papStr} N** quando imerso em água doce (**${gammaFStr} N/m³**). Qual é o peso específico médio do bloco?`;
  }

  let textoGeometria = '';
  const geo = simulacao.geometria;

  if (geo === 'CUBE') {
    const aresta = dimensoes.find(d => d.label.includes('Aresta'))?.value || '1,00 m';
    textoGeometria = `Um bloco cúbico de aresta **${aresta}**`;
  } else if (geo === 'SPHERE') {
    const raio = dimensoes.find(d => d.label.includes('Raio'))?.value || '0,50 m';
    textoGeometria = `Uma esfera de raio **${raio}**`;
  } else if (geo === 'CYLINDER') {
    const raio = dimensoes.find(d => d.label.includes('Raio'))?.value || '0,50 m';
    const altura = dimensoes.find(d => d.label.includes('Altura'))?.value || '1,00 m';
    textoGeometria = `Um cilindro de raio **${raio}** e altura **${altura}**`;
  } else {
    // Paralelepípedo ou genérico
    const largura = dimensoes.find(d => d.label.includes('Largura'))?.value || '1,00 m';
    const comprimento = dimensoes.find(d => d.label.includes('Comprimento'))?.value || '1,00 m';
    const l = largura.replace(' m', '');
    const c = comprimento.replace(' m', '');
    textoGeometria = `Um paralelepípedo de dimensões **${l} m × ${l} m × ${c} m**`;
  }

  // Se tiver peso extra
  const pesoExtraStr = simulacao.pesoExtra > 0 ? ` e uma carga adicional de **${simulacao.pesoExtra} N** no topo` : '';

  return `${textoGeometria} e densidade de **${densidadeObj} kg/m³** é colocado${pesoExtraStr} em um recipiente contendo um fluido de densidade **${densidadeFluido} kg/m³**. Considerando a aceleração da gravidade **g = 9,81 m/s²**, determine:`;
};
