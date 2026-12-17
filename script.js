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

    let classe, titulo;
    if (vooAtual.preco <= media * 0.80) {
        classe = "bom";
        titulo = "BOM PREÇO (Ótimo)";
    } else if (vooAtual.preco <= media * 0.90) {
        classe = "bom";
        titulo = "BOM PREÇO";
    } else if (vooAtual.preco <= media * 1.10) {
        classe = "medio";
        titulo = "PREÇO NA MÉDIA";
    } else {
        classe = "caro";
        titulo = "CARO";
    }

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

    areaHistorico.innerHTML =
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