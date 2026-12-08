import type { Area, AreaInfo } from "@/types/domain";

/**
 * Áreas do Porto do Itaqui.
 *
 * O QUE É REAL (fontes públicas, conferidas em out/2026):
 *  - nomes e numeração dos berços, perfil de carga, operadores e números em `info`.
 * O QUE AINDA É FICTÍCIO:
 *  - polígonos (desenho esquemático, só respeita a ordem dos berços no cais),
 *  - capacidade/ocupação de pessoas, câmeras e responsáveis (não são públicos).
 * Para o mapa real: trocar `polygon` pelos vetores da planta/GIS da EMAP mantendo o viewBox 0 0 1000 560.
 */

const SRC = {
  antaqIqi16: { label: "ANTAQ · EVTEA IQI16, seção C (2024)", url: "https://www.gov.br/antaq/pt-br/acesso-a-informacao/participacao-social/audiencias-e-consultas-publicas/audiencias-encerradas/audiencia-publica-ndeg-17-2024-antaq-iqi16/secao-c-engenharia_compressed.pdf" },
  antaqIqi16Op: { label: "ANTAQ · EVTEA IQI16, seção D (2024)", url: "https://www.gov.br/antaq/pt-br/acesso-a-informacao/participacao-social/audiencias-e-consultas-publicas/audiencias-encerradas/audiencia-publica-ndeg-17-2024-antaq-iqi16/secao-d-operacional_compressed.pdf" },
  agenciaGov: { label: "Agência Gov (jun/2025)", url: "https://agenciagov.ebc.com.br/noticias/202506/porto-do-itaqui-conecta-regioes-produtoras-do-norte-e-centro-oeste-do-pais" },
  b98: { label: "Imirante (jun/2026)", url: "https://m.imirante.com/noticias/sao-luis/amp/2026/06/25/porto-do-itaqui-apresenta-recorde-de-movimentacao-em-maio-e-projeto-de-expansao" },
  b99: { label: "Datamar · Suzano e Granel Química", url: "https://datamarnews.com/noticias/suzano-and-granel-quimica-finish-works-in-the-port-of-itaqui/" },
  b99b: { label: "VesselFinder · Píer 99", url: "https://www.vesselfinder.com/news/22997-Wilson-Sons-participates-in-the-first-full-load-operation-of-the-new-berth-of-the-Port-of-Itaqui" },
  b106: { label: "Datamar · Suezmax no berço 106", url: "https://datamarnews.com/noticias/itaqui-port-sees-one-of-brazils-largest-suezmax-ships-dock-on-berth-106/" },
  b108: { label: "O Imparcial · berço 108", url: "https://oimparcial.com.br/negocios/2018/03/novo-berco-do-porto-do-itaqui-movimentara-4-milhoes-de-toneladas-ao-ano/" },
  liq: { label: "Eu Quero Investir · leilão de líquidos", url: "https://euqueroinvestir.com//santos-brasil-stbp3-ugpa3-leilao-porto-itaqui/" },
};

const multiSolid: AreaInfo["profile"] = "Granéis sólidos mecanizados, granéis sólidos e carga geral";

// Cais: 10 berços lado a lado (98 a 108, sem 107), na ordem real de numeração.
const BW = 90;
const GAP = 6;
const berth = (i: number): [number, number][] => {
  const x = 20 + i * (BW + GAP);
  return [[x, 112], [x + BW, 112], [x + BW, 192], [x, 192]];
};
const box = (x0: number, y0: number, x1: number, y1: number): [number, number][] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export const areasMock: Area[] = [
  {
    id: "a_b98", code: "B98", name: "Berço 98", level: "restrito", capacity: 60, occupancy: 24, parentId: null, responsibleIds: ["u_gestor"], cameraIds: [], polygon: berth(0),
    info: { profile: "Em construção (canteiro de obras)", operator: "EMAP, com recursos próprios", facts: ["Entrega prevista no 2º semestre de 2026", "+8 milhões t/ano de capacidade a partir de 2027"], sources: [SRC.b98, SRC.agenciaGov] },
  },
  {
    id: "a_b99", code: "B99", name: "Berço 99", level: "controlado", capacity: 30, occupancy: 9, parentId: null, responsibleIds: ["u_gestor"], cameraIds: ["c33"], polygon: berth(1),
    info: { profile: "Celulose; também trigo e fertilizantes", operator: "Suzano (arrendamento de 2018, 25 anos)", facts: ["Obra concluída em 24/03/2022", "Ocupação do berço: 86% em 2023"], sources: [SRC.b99, SRC.b99b, SRC.antaqIqi16Op] },
  },
  {
    id: "a_b100", code: "B100", name: "Berço 100", level: "controlado", capacity: 30, occupancy: 12, parentId: null, responsibleIds: ["u_gestor"], cameraIds: [], polygon: berth(2),
    info: { profile: multiSolid, facts: ["Ocupação do berço entre 74% e 95% (2018 a 2023)"], sources: [SRC.antaqIqi16, SRC.antaqIqi16Op] },
  },
  {
    id: "a_b101", code: "B101", name: "Berço 101", level: "controlado", capacity: 30, occupancy: 18, parentId: null, responsibleIds: ["u_gestor"], cameraIds: ["c21"], polygon: berth(3),
    info: { profile: multiSolid, facts: ["Calado operacional de até 11,5 m (navios de ~40 mil TPB)"], sources: [SRC.antaqIqi16, SRC.antaqIqi16Op] },
  },
  {
    id: "a_b102", code: "B102", name: "Berço 102", level: "restrito", capacity: 25, occupancy: 4, parentId: null, responsibleIds: ["u_gestor"], cameraIds: ["c07", "c08"], polygon: berth(4),
    info: { profile: "Granéis sólidos, granel líquido, GLP, contêiner e carga geral", facts: ["Calado operacional de até 11,5 m", "Restrito no sistema por operar GLP"], sources: [SRC.antaqIqi16, SRC.antaqIqi16Op] },
  },
  {
    id: "a_b103", code: "B103", name: "Berço 103", level: "controlado", capacity: 30, occupancy: 22, parentId: null, responsibleIds: ["u_gestor"], cameraIds: ["c18"], polygon: berth(5),
    info: { profile: "Granel líquido, granéis sólidos, carga geral e GLP", facts: ["Ocupação do berço entre 77% e 95% (2018 a 2023)"], sources: [SRC.antaqIqi16, SRC.antaqIqi16Op] },
  },
  {
    id: "a_b104", code: "B104", name: "Berço 104", level: "controlado", capacity: 30, occupancy: 10, parentId: null, responsibleIds: ["u_gestor"], cameraIds: [], polygon: berth(6),
    info: { profile: "Perfil de carga não detalhado nas fontes consultadas", sources: [SRC.antaqIqi16Op] },
  },
  {
    id: "a_b105", code: "B105", name: "Berço 105", level: "controlado", capacity: 30, occupancy: 13, parentId: null, responsibleIds: ["u_gestor"], cameraIds: ["c15"], polygon: berth(7),
    info: { profile: "Grãos, com descarga ferroviária", operator: "TPSL (Terminal Portuário São Luís)", facts: ["Estrutura de descarga ferroviária de grãos no berço"], sources: [SRC.agenciaGov] },
  },
  {
    id: "a_b106", code: "B106", name: "Berço 106", level: "restrito", capacity: 20, occupancy: 6, parentId: null, responsibleIds: ["u_gestor"], cameraIds: ["c27"], polygon: berth(8),
    info: { profile: "Navios-tanque de grande porte (combustíveis)", facts: ["O mais profundo do porto: 19 m na baixa-mar, até 26 m na maré de sizígia", "Recebeu Suezmax com 130 mil t de diesel"], sources: [SRC.b106] },
  },
  {
    id: "a_b108", code: "B108", name: "Berço 108", level: "restrito", capacity: 20, occupancy: 5, parentId: null, responsibleIds: ["u_gestor"], cameraIds: [], polygon: berth(9),
    info: { profile: "Combustíveis (píer petroleiro)", facts: ["+40% na capacidade de combustíveis, cerca de 4 milhões t/ano"], sources: [SRC.b108] },
  },

  // Retroárea (posição esquemática)
  {
    id: "a_iqi16", code: "IQI16", name: "IQI16 · Fertilizantes", level: "controlado", capacity: 80, occupancy: 31, parentId: null, responsibleIds: ["u_gestor"], cameraIds: ["c14"], polygon: box(20, 212, 206, 372),
    info: { profile: "Terminal de fertilizantes (área em arrendamento)", facts: ["21.829,92 m², antiga área da Conab", "Armazém previsto de ~9.550 m², 70 mil t", "Atende a faixa de berços 99 a 103"], sources: [SRC.antaqIqi16, SRC.antaqIqi16Op] },
  },
  {
    id: "a_tegram", code: "TEGRAM", name: "Tegram", level: "controlado", capacity: 140, occupancy: 64, parentId: null, responsibleIds: ["u_gestor"], cameraIds: ["c05"], polygon: box(212, 212, 494, 372),
    info: { profile: "Terminal de Grãos do Maranhão", facts: ["Armazenagem de 500 mil t", "84,3 milhões t de grãos em 10 anos"], sources: [SRC.agenciaGov] },
  },
  {
    id: "a_tpsl", code: "TPSL", name: "TPSL", level: "controlado", capacity: 120, occupancy: 71, parentId: null, responsibleIds: ["u_gestor"], cameraIds: ["c12"], polygon: box(500, 212, 782, 372),
    info: { profile: "Terminal Portuário São Luís (grãos)", facts: ["5 silos e 2 armazéns", "Capacidade estática de 255 mil t"], sources: [SRC.agenciaGov] },
  },
  {
    id: "a_liq", code: "LIQ", name: "Granéis líquidos", level: "restrito", capacity: 40, occupancy: 11, parentId: null, responsibleIds: ["u_gestor"], cameraIds: ["c25"], polygon: box(788, 212, 974, 372),
    info: { profile: "Parque de tancagem de combustíveis", operator: "Ultracargo, Granel Química, Santos Brasil e outros", facts: ["Granel Química: 96 mil m³ (T1) + 50 mil m³ (T2)", "Ultracargo: terminal ampliado para 155 mil m³"], sources: [SRC.b99, SRC.liq] },
  },

  // Acessos e apoio (posição esquemática)
  {
    id: "a_pan", code: "PAN", name: "Portaria Norte", level: "livre", capacity: 30, occupancy: 6, parentId: null, responsibleIds: ["u_admin"], cameraIds: ["c01", "c02"], polygon: box(20, 392, 300, 532),
    info: { profile: "Portaria de Acesso Norte", facts: ["Em projeto de ampliação"], sources: [SRC.antaqIqi16Op] },
  },
  {
    id: "a_adm", code: "ADM", name: "Administração EMAP", level: "livre", capacity: 150, occupancy: 58, parentId: null, responsibleIds: ["u_admin"], cameraIds: ["c30"], polygon: box(310, 392, 690, 532),
    info: { profile: "Autoridade portuária: Empresa Maranhense de Administração Portuária", sources: [SRC.b98] },
  },
  {
    id: "a_pas", code: "PAS", name: "Portaria Sul", level: "livre", capacity: 30, occupancy: 3, parentId: null, responsibleIds: ["u_admin"], cameraIds: ["c03"], polygon: box(700, 392, 974, 532),
    info: { profile: "Portaria de acesso sul", facts: ["A saída do IQI16 fica próxima a ela"], sources: [SRC.antaqIqi16] },
  },
];
