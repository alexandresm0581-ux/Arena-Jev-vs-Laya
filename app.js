// ===== VERITAS ARENA — Jev x Laya (SIMULADO) =====
// Nenhuma API é chamada. As decisões vêm de sinais textuais.
// Jev simulado: calibrado de fábrica, mais lento (rede), cobra por token.
// Laya simulado: local, rápido, custo zero, confiança crua exagerada
// que passa por calibragem com temperatura T = 1,8.

const $ = id => document.getElementById(id);
const dormir = ms => new Promise(r => setTimeout(r, ms));
const limitar = (v, min, max) => Math.min(max, Math.max(min, v));
const contarTokens = t => Math.ceil(t.length / 4);
const pct = v => Math.round(v * 100) + "%";
let rodadas = 0;

// Sinais: [trecho procurado, peso, rótulo] — peso positivo empurra p/ FAKE
const SINAIS = [
  ["urgente", .16, "pressa artificial"], ["compartilhe", .16, "pedido de compartilhamento"],
  ["antes que apaguem", .20, "medo de censura"], ["esconde", .15, "conspiração: 'escondem de você'"],
  ["milagrosa", .18, "cura milagrosa"], ["milagre", .15, "promessa milagrosa"],
  ["nenhuma emissora", .16, "mídia não mostra"], ["você não vai acreditar", .15, "clickbait"],
  ["chocante", .11, "sensacionalismo"], ["segredo", .11, "segredo revelado"],
  ["grátis", .12, "dinheiro fácil"], ["clique agora", .15, "clique agora"],
  ["vagas acabando", .12, "escassez falsa"], ["bloquear seu dinheiro", .16, "ameaça ao bolso"],
  ["segundo a", -.15, "fonte atribuída"], ["segundo o", -.15, "fonte atribuída"],
  ["prefeitura", -.11, "órgão oficial citado"], ["secretaria", -.11, "órgão oficial citado"],
  ["dados", -.10, "dados citados"], ["estudo", -.13, "estudo citado"],
  ["universidade", -.13, "universidade citada"], ["pesquisadores", -.12, "pesquisadores citados"],
  ["publicado", -.11, "publicação citada"], ["revista científica", -.15, "revista científica"],
  ["cautela", -.10, "cautela na conclusão"], ["oficial", -.09, "canal oficial"],
  ["diário", -.09, "documento oficial"], ["participantes", -.09, "amostra descrita"]
];

function analisarSinais(texto) {
  const t = texto.toLowerCase();
  const achados = [];
  let placar = 0;
  for (const [trecho, peso, rotulo] of SINAIS) {
    if (t.includes(trecho)) { placar += peso; achados.push({ rotulo, fake: peso > 0 }); }
  }
  const exclamacoes = (texto.match(/!/g) || []).length;
  if (exclamacoes >= 3) { placar += .14; achados.push({ rotulo: exclamacoes + " exclamações", fake: true }); }
  const maiusculas = texto.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (maiusculas.length > 20 && maiusculas.replace(/[^A-ZÀ-Þ]/g, "").length / maiusculas.length > .35) {
    placar += .12; achados.push({ rotulo: "MUITO TEXTO EM CAIXA ALTA", fake: true });
  }
  if (/\d+\s?%/.test(texto)) { placar -= .09; achados.push({ rotulo: "número verificável (%)", fake: false }); }
  return { placar, achados };
}

// Probabilidade base de ser FAKE, a partir dos sinais
function probFakeBase(texto) {
  const { placar } = analisarSinais(texto);
  return limitar(.5 + placar, .04, .96);
}

// Jev: lê o placar quase como ele é (calibrado de fábrica)
function probFakeJev(texto) { return probFakeBase(texto); }

// Laya: confiança crua exagerada, depois calibrada com T = 1,8
function probFakeLaya(texto) {
  const base = probFakeBase(texto);
  const crua = limitar(.5 + (base - .5) * 1.45, .02, .98);      // exagero de fábrica
  const calibrada = .5 + (crua - .5) / 1.8;                      // botão de humildade
  return { crua, calibrada };
}

const FASES = {
  jev: [
    ["Tentativa 1 • Leitura", "Enviando o texto pela rede e lendo o enunciado inteiro: é fake ou verdadeira?"],
    ["Tentativa 2 • Cruzamento", "Conferindo os sinais um contra o outro: fonte, tom, promessa e urgência."],
    ["Tentativa 3 • Veredito", "Fechando a probabilidade já calibrada de fábrica e aplicando o Portão."]
  ],
  laya: [
    ["Tentativa 1 • Leitura local", "Tokenizando e lendo tudo de uma vez na sua máquina. Nada sai daqui."],
    ["Tentativa 2 • Pontuação das opções", "Pontuando cada marcador: FAKE contra VERDADEIRA, sinal por sinal."],
    ["Tentativa 3 • Calibragem", "A confiança crua veio exagerada. Aplicando a temperatura T = 1,8 antes do Portão."]
  ]
};

function hashTexto(t) { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 997; return h; }

async function rodar(modelo) {
  const texto = $("noticia").value.trim();
  if (!texto) return alert("Cole uma notícia primeiro.");
  const ehJev = modelo === "jev";
  const nome = ehJev ? "Jev" : "Laya";
  const ids = ehJev
    ? { status: "statusJev", veredito: "vereditoJev", conf: "confJev", barra: "barraJev", fases: "fasesJev", tempo: "tempoJev", tokens: "tokensJev", custo: "custoJev", leitura: "leituraJev" }
    : { status: "statusLaya", veredito: "vereditoLaya", conf: "confLaya", barra: "barraLaya", fases: "fasesLaya", tempo: "tempoLaya", tokens: "tokensLaya", custo: "custoLaya", leitura: "leituraLaya" };

  const resultado = ehJev ? { calibrada: probFakeJev(texto) } : probFakeLaya(texto);
  const probFake = resultado.calibrada;
  const ehFake = probFake >= .5;
  const confianca = ehFake ? probFake : 1 - probFake;
  const tokens = contarTokens(texto) + (ehJev ? 132 : 48); // texto + enunciado da pergunta
  const h = hashTexto(texto);
  const tempos = ehJev ? [210 + h % 140, 180 + h % 120, 150 + h % 90] : [14 + h % 8, 11 + h % 6, 9 + h % 5];
  const tempoTotal = tempos.reduce((a, b) => a + b, 0);
  const custo = ehJev ? tokens * 0.042 / 1000000 : 0;

  $(ids.status).textContent = "analisando…";
  $(ids.status).className = "status rodando";
  $(ids.veredito).textContent = "…";
  $(ids.veredito).className = "veredito";
  $(ids.fases).innerHTML = FASES[modelo].map(([titulo, desc], i) =>
    `<div class="fase" id="fase-${modelo}-${i}"><b>${titulo}<em></em></b><p>${desc}</p></div>`).join("");

  // Evolução das 3 tentativas: a probabilidade sai do empate e converge
  const fatores = [.42, .76, 1];
  for (let i = 0; i < 3; i++) {
    const fase = $("fase-" + modelo + "-" + i);
    fase.classList.add("ativa");
    await dormir(720); // pausa só para você ver a fase; o tempo exibido é o simulado
    const parcial = .5 + (probFake - .5) * fatores[i];
    const confParcial = parcial >= .5 ? parcial : 1 - parcial;
    fase.querySelector("em").textContent =
      (parcial >= .5 ? "tendendo FAKE " : "tendendo VERDADEIRA ") + pct(confParcial) + " • " + tempos[i] + "ms";
    fase.classList.remove("ativa");
    fase.classList.add("feita");
    $(ids.barra).style.width = pct(confParcial);
    $(ids.conf).textContent = pct(confParcial);
  }

  const rotulo = confianca < .60 ? "⚠️ INCERTO" : ehFake ? "🚫 FAKE" : "✅ VERDADEIRA";
  $(ids.veredito).textContent = rotulo;
  $(ids.veredito).className = "veredito " + (confianca < .60 ? "incerto" : ehFake ? "fake" : "verdadeira");
  $(ids.conf).textContent = pct(confianca);
  $(ids.barra).style.width = pct(confianca);
  $(ids.tempo).textContent = tempoTotal + " ms";
  $(ids.tokens).textContent = tokens;
  $(ids.custo).textContent = ehJev ? "US$ " + custo.toFixed(6) : "R$ 0,00";
  $(ids.status).textContent = "concluído";
  $(ids.status).className = "status pronto";
  $(ids.leitura).textContent = ehJev
    ? `Probabilidade de ser fake: ${pct(probFake)}. Confiança já veio calibrada, mas o texto viajou pela rede e cada token custou.`
    : `Probabilidade de ser fake: ${pct(probFake)} calibrada (crua era ${pct(resultado.crua)}). Rodou local, rápido e sem custo por token.`;

  mostrarSinais(texto);
  rodadas++;
  $("statRodadas").textContent = rodadas;
  const tr = document.createElement("tr");
  tr.innerHTML = `<td>${texto.slice(0, 48)}…</td><td>${nome}</td><td>${rotulo}</td><td>${pct(confianca)}</td><td>${tempoTotal} ms</td><td>${tokens}</td><td>${ehJev ? "US$ " + custo.toFixed(6) : "R$ 0,00"}</td>`;
  $("historico").prepend(tr);
}

function mostrarSinais(texto) {
  const { achados } = analisarSinais(texto);
  $("sinais").innerHTML = achados.length
    ? achados.map(a => `<span class="chip ${a.fake ? "fake" : "verdadeira"}">${a.fake ? "🚩" : "✔"} ${a.rotulo}</span>`).join("")
    : `<span class="chip neutro">nenhum sinal forte: texto neutro, confiança tende ao empate</span>`;
}

function travar(bloquear) { ["btnJev", "btnLaya", "btnAmbos"].forEach(id => $(id).disabled = bloquear); }
$("btnJev").addEventListener("click", async () => { travar(true); await rodar("jev"); travar(false); });
$("btnLaya").addEventListener("click", async () => { travar(true); await rodar("laya"); travar(false); });
$("btnAmbos").addEventListener("click", async () => { travar(true); await Promise.all([rodar("jev"), rodar("laya")]); travar(false); });
$("btnLimpar").addEventListener("click", () => { $("historico").innerHTML = ""; });
document.querySelectorAll("[data-ex]").forEach(b => b.addEventListener("click", () => { $("noticia").value = b.dataset.ex; atualizarContador(); }));
function atualizarContador() { $("contador").textContent = contarTokens($("noticia").value) + " tokens estimados"; }
$("noticia").addEventListener("input", atualizarContador);
atualizarContador();