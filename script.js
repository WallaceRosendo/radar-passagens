const seletorOrigem = document.getElementById("seletor-origem");
const seletorDestino = document.getElementById("seletor-destino");
const areaAviso = document.getElementById("aviso-preco");
const areaHistorico = document.getElementById("historico-precos");

const cidades = {
    GRU: "São Paulo",
    BSB: "Brasília",
    CNF: "Belo Horizonte",
    CWB: "Curitiba",
    FOR: "Fortaleza",
    GIG: "Rio de Janeiro",
    POA: "Porto Alegre",
    REC: "Recife",
    SSA: "Salvador",
};

function nomeAeroporto(sigla) {
    return (cidades[sigla] || sigla) + " (" + sigla + ")"; // "GRU" -> "São Paulo (GRU)"
}

function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", {style: "currency", currency: "BRL"});
}

function formatarData(data) {
    const [ano, mes, dia] = data.split("-");
    return dia + "/" + mes + "/" + ano; // "2026-09-15" -> "15/09/2026"
}

function ordenarPorNome(siglas) {
    return siglas.sort((a, b) =>
        nomeAeroporto(a).localeCompare(nomeAeroporto(b), "pt-BR")
    );
}

function limparResultado() {
    areaAviso.innerHTML = "";
    areaAviso.className = "";
    areaHistorico.innerHTML = "";
}

let dados = {};

fetch("dados.json")
    .then(resposta => resposta.json())
    .then(json => {
        dados = json;
        preencherOrigens();
    })
    .catch(() => {
        areaAviso.className = "caro";
        areaAviso.textContent =
            "Não foi possível carregar os dados.";
    });

function preencherOrigens() {
    const origens = new Set(Object.keys(dados).map(rota => rota.split("-")[0]));
    for (const origem of ordenarPorNome([...origens])) {
        seletorOrigem.add(new Option(nomeAeroporto(origem), origem));
    }
}

seletorOrigem.addEventListener("change", function () {
    const origem = seletorOrigem.value;

    limparResultado();
    seletorDestino.innerHTML = "";
    seletorDestino.add(new Option("-- Selecione --", ""));

    if (origem === "") {
        seletorDestino.disabled = true;
        return;
    }

    const destinos = Object.keys(dados)
        .filter(rota => rota.startsWith(origem + "-"))
        .map(rota => rota.split("-")[1]);

    for (const destino of ordenarPorNome(destinos)) {
        seletorDestino.add(new Option(nomeAeroporto(destino), destino));
    }
    seletorDestino.disabled = false;

    if (destinos.length === 1) {
        seletorDestino.value = destinos[0];
        mostrarRota(origem + "-" + destinos[0]);
    }
});

seletorDestino.addEventListener("change", function () {
    if (seletorDestino.value === "") {
        limparResultado();
        return;
    }
    mostrarRota(seletorOrigem.value + "-" + seletorDestino.value);
});

function mostrarRota(rota) {
    const voos = dados[rota];
    if (!voos) {
        limparResultado();
        return;
    }
    const [origem, destino] = rota.split("-");

    const precos = voos.map(v => v.preco);
    const media = precos.reduce((soma, p) => soma + p, 0) / precos.length;
    const menor = Math.min(...precos);
    const maior = Math.max(...precos);

    const menorPorData = {};
    for (const voo of voos) {
        const atual = menorPorData[voo.data];
        if (!atual || voo.preco < atual.preco) {
            menorPorData[voo.data] = voo;
        }
    }
    const datas = Object.keys(menorPorData).sort().reverse(); // mais recente primeiro

    const vooAtual = menorPorData[datas[0]];
    const diferenca = (vooAtual.preco - media) * 100 / media;

    const { classe, titulo } = classificarPreco(vooAtual.preco, media);

    const posicao = diferenca < 0 ? "abaixo" : "acima";
    const percentual = Math.abs(diferenca).toFixed(1).replace(".", ",");

    areaAviso.className = classe;
    areaAviso.innerHTML =
        "<div class='aviso-rota'>" + nomeAeroporto(origem) + " → " + nomeAeroporto(destino) + "</div>" +
        "<div class='aviso-titulo'>" + titulo + "</div>" +
        "<div class='aviso-preco'>" + formatarPreco(vooAtual.preco) + "</div>" +
        "<div class='aviso-detalhe'>" +
        "Voo " + vooAtual.numero_voo + " da " + vooAtual.companhia +
        " em " + formatarData(vooAtual.data) + ".<br>" +
        percentual + "% " + posicao + " da média da rota (" + formatarPreco(media) + ")." +
        "</div>";

    let linhas = "";
    datas.forEach((data, posicaoNaLista) => {
        const voo = menorPorData[data];
        const selo = posicaoNaLista === 0 ? "<span class='selo'>atual</span>" : "";
        const classeLinha = posicaoNaLista === 0 ? " class='atual'" : "";
        linhas +=
            "<tr" + classeLinha + ">" +
            "<td>" + formatarData(data) + selo + "</td>" +
            "<td>" + voo.companhia + "</td>" +
            "<td>" + voo.numero_voo + "</td>" +
            "<td>" + formatarPreco(voo.preco) + "</td>" +
            "</tr>";
    });

    const datasCrescentes = [...datas].reverse();
    const limite = dataMenosDias(datas[0], 30);
    const ultimos30Dias = datasCrescentes.filter(data => data >= limite);

    areaHistorico.innerHTML =
        "<section class='cartao'>" +
        "<h2>Evolução do preço (últimos 30 dias)</h2>" +
        criarGrafico(ultimos30Dias, menorPorData, media) +
        "</section>" +
        "<section class='cartao'>" +
        "<h2>Histórico de preços</h2>" +
        "<div class='resumo'>" +
        "<div class='info'><span>Menor preço</span><strong>" + formatarPreco(menor) + "</strong></div>" +
        "<div class='info'><span>Preço médio</span><strong>" + formatarPreco(media) + "</strong></div>" +
        "<div class='info'><span>Maior preço</span><strong>" + formatarPreco(maior) + "</strong></div>" +
        "</div>" +
        "<div class='rolagem'><table>" +
        "<thead><tr><th>Data do voo</th><th>Companhia</th><th>Voo</th><th>Menor preço do dia</th></tr></thead>" +
        "<tbody>" + linhas + "</tbody>" +
        "</table></div>" +
        "</section>";
}

function classificarPreco(preco, media) {
    if (preco <= media * 0.80) return {classe: "bom", titulo: "BOM PREÇO (Ótimo)"};
    if (preco <= media * 0.90) return {classe: "bom", titulo: "BOM PREÇO"};
    if (preco <= media * 1.10) return {classe: "medio", titulo: "PREÇO NA MÉDIA"};
    return {classe: "caro", titulo: "CARO"};
}

// Ideia criativa: gráfico da evolução do preço
function criarGrafico(datasOrdenadas, menorPorData, media) {
    const cores = {bom: "#2e9e4f", medio: "#8793a3", caro: "#d6404f"};
    const largura = 700, altura = 280;
    const margem = {topo: 20, direita: 20, base: 40, esquerda: 70};
    const areaL = largura - margem.esquerda - margem.direita;
    const areaA = altura - margem.topo - margem.base;

    const valores = datasOrdenadas.map(d => menorPorData[d].preco);
    const minimo = Math.min(...valores, media);
    const maximo = Math.max(...valores, media);
    const folga = (maximo - minimo) * 0.1;
    const yMin = minimo - folga;
    const yMax = maximo + folga;

    const t0 = new Date(datasOrdenadas[0]).getTime();
    const t1 = new Date(datasOrdenadas[datasOrdenadas.length - 1]).getTime();
    const x = data => margem.esquerda +
        (t1 === t0 ? areaL / 2 : (new Date(data).getTime() - t0) / (t1 - t0) * areaL);
    const y = preco => margem.topo + (yMax - preco) / (yMax - yMin) * areaA;

    const texto = "font-size='11' fill='#5b6676' font-family='Arial, sans-serif'";
    let svg = "";

    for (let i = 0; i <= 4; i++) {
        const valor = yMin + (yMax - yMin) * i / 4;
        svg += `<line x1='${margem.esquerda}' x2='${largura - margem.direita}' y1='${y(valor)}' y2='${y(valor)}' stroke='#e3e8ef'/>` +
            `<text x='${margem.esquerda - 8}' y='${y(valor) + 4}' text-anchor='end' ${texto}>R$ ${Math.round(valor).toLocaleString("pt-BR")}</text>`;
    }

    const indices = [0, Math.floor((datasOrdenadas.length - 1) / 2), datasOrdenadas.length - 1];
    for (const i of indices) {
        const data = datasOrdenadas[i];
        const [, mes, dia] = data.split("-");
        svg += `<text x='${x(data)}' y='${altura - 14}' text-anchor='middle' ${texto}>${dia}/${mes}</text>`;
    }

    svg += `<line x1='${margem.esquerda}' x2='${largura - margem.direita}' y1='${y(media)}' y2='${y(media)}' stroke='#0866ff' stroke-width='1.5' stroke-dasharray='6 4'/>`;

    const pontos = datasOrdenadas.map(d => x(d).toFixed(1) + "," + y(menorPorData[d].preco).toFixed(1)).join(" ");
    svg += `<polyline points='${pontos}' fill='none' stroke='#a9c4f5' stroke-width='1.5'/>`;

    let diasBons = 0;
    let melhor = menorPorData[datasOrdenadas[0]];
    datasOrdenadas.forEach((data, i) => {
        const voo = menorPorData[data];
        const {classe} = classificarPreco(voo.preco, media);
        if (classe === "bom") diasBons++;
        if (voo.preco < melhor.preco) melhor = voo;

        const ehAtual = i === datasOrdenadas.length - 1;
        svg += `<circle cx='${x(data)}' cy='${y(voo.preco)}' r='${ehAtual ? 6 : 3.5}' fill='${cores[classe]}'` +
            (ehAtual ? " stroke='#272727' stroke-width='2'" : "") + ">" +
            `<title>${formatarData(data)}: ${formatarPreco(voo.preco)} (${voo.companhia} ${voo.numero_voo})${ehAtual ? " - preço atual" : ""}</title></circle>`;
    });

    const legenda =
        "<div class='legenda'>" +
        "<span><i class='ponto' style='background:" + cores.bom + "'></i>Bom preço</span>" +
        "<span><i class='ponto' style='background:" + cores.medio + "'></i>Na média</span>" +
        "<span><i class='ponto' style='background:" + cores.caro + "'></i>Caro</span>" +
        "<span><i class='ponto atual'></i>Preço atual</span>" +
        "<span>Linha tracejada: média da rota em todo o período (" + formatarPreco(media) + ")</span>" +
        "</div>";

    const resumo =
        "<p class='destaque'>Melhor dia para voar nesse período: <strong>" + formatarData(melhor.data) + "</strong> por <strong>" +
        formatarPreco(melhor.preco) + "</strong> (" + melhor.companhia + "). " +
        "Dias com bom preço no período: <strong>" + diasBons + " de " + datasOrdenadas.length + "</strong>.</p>";

    return "<svg id='grafico-svg' viewBox='0 0 " + largura + " " + altura + "' role='img' " +
        "aria-label='Gráfico da evolução do menor preço por data de voo'>" + svg + "</svg>" +
        legenda + resumo;
}

function dataMenosDias(data, dias) {
    const d = new Date(data);
    d.setUTCDate(d.getUTCDate() - dias);
    return d.toISOString().slice(0, 10); // "2026-12-13" -> "2026-11-13"
}