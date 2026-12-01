document.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("filtroGato").addEventListener("change", carregarAdocoes);
    document.getElementById("tabelaAdocoes").addEventListener("click", cliqueNaTabela);
    await carregarFiltroGatos();
    carregarAdocoes();
});

function escaparHtml(texto) {
    return String(texto).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

function mostrarMensagem(texto, erro = false) {
    const caixa = document.getElementById("mensagemGlobal");
    caixa.textContent = texto;
    caixa.style.color = erro ? "#b3261e" : "#198754";
    caixa.hidden = !texto;
}

function formatarTelefone(d) {
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return d;
}

function formatarData(iso) {
    return new Date(iso + "T00:00:00").toLocaleDateString("pt-BR");
}

// Preenche o filtro com os gatos cadastrados
async function carregarFiltroGatos() {
    try {
        const resposta = await fetch("/api/gatos");
        if (!resposta.ok) return;
        const gatos = await resposta.json();
        const select = document.getElementById("filtroGato");
        gatos.forEach(g => select.add(new Option(g.nome, g.id)));
    } catch (erro) {
        console.error("Erro ao carregar gatos para o filtro:", erro);
    }
}

// Consulta cruzada: GET /api/adocoes?gato=ID (junta adoção + gato + adotante)
async function carregarAdocoes() {
    const corpo = document.getElementById("tabelaAdocoes");
    const filtro = document.getElementById("filtroGato").value;
    const url = filtro ? `/api/adocoes?gato=${encodeURIComponent(filtro)}` : "/api/adocoes";

    try {
        const resposta = await fetch(url);
        if (resposta.status === 401) {
            corpo.innerHTML = `<tr><td colspan="8">Faça login para ver as adoções. <a href="login.html">Entrar</a></td></tr>`;
            return;
        }
        if (!resposta.ok) throw new Error("Status " + resposta.status);
        const adocoes = await resposta.json();

        if (adocoes.length === 0) {
            corpo.innerHTML = `<tr><td colspan="8">Nenhuma adoção encontrada.</td></tr>`;
            return;
        }

        corpo.innerHTML = "";
        adocoes.forEach(a => {
            corpo.innerHTML += `
            <tr>
                <td>${a.id}</td>
                <td>${escaparHtml(a.gato)}</td>
                <td>${escaparHtml(a.histMedico)}</td>
                <td>${escaparHtml(a.adotante)}</td>
                <td>${escaparHtml(a.email)}</td>
                <td>${escaparHtml(formatarTelefone(a.telefone))}</td>
                <td>${formatarData(a.data)}</td>
                <td style="text-align:center;">
                    <button class="btn-perigo" data-id="${a.id}">Cancelar adoção</button>
                </td>
            </tr>`;
        });
    } catch (erro) {
        console.error("Erro ao carregar adoções:", erro);
        corpo.innerHTML = `<tr><td colspan="8">Não foi possível carregar as adoções agora.</td></tr>`;
    }
}

function cliqueNaTabela(e) {
    const botao = e.target.closest("button[data-id]");
    if (botao) cancelarAdocao(Number(botao.dataset.id));
}

async function cancelarAdocao(id) {
    if (!confirm("Cancelar esta adoção? O gato voltará a ficar disponível.")) return;
    try {
        const resposta = await fetch(`/api/adocoes/${id}`, { method: "DELETE" });
        if (!resposta.ok) {
            const dados = await resposta.json().catch(() => ({}));
            mostrarMensagem(dados.erro || "Não foi possível cancelar a adoção.", true);
            return;
        }
        mostrarMensagem("Adoção cancelada.");
        await carregarAdocoes();
    } catch (erro) {
        console.error("Erro ao cancelar adoção:", erro);
        mostrarMensagem("Não foi possível conectar ao servidor.", true);
    }
}
