const API_VOLUNTARIOS = "/api/voluntarios";
let voluntarios = [];

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("buscaVoluntario").addEventListener("input", (e) => atualizarTabela(e.target.value));
    document.getElementById("formVoluntario").addEventListener("submit", salvarVol);
    carregarVoluntarios();
});

function abrirModalVol() {
    document.getElementById("formVoluntario").reset();
    document.getElementById("volId").value = "";
    document.getElementById("modalVolLabel").innerText = "Adicionar Voluntário";
    document.getElementById("meuModalVol").classList.remove("escondido");
}
function fecharModalVol() { document.getElementById("meuModalVol").classList.add("escondido"); }

function escaparHtml(texto) {
    return String(texto).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

async function carregarVoluntarios() {
    try {
        const resposta = await fetch(API_VOLUNTARIOS);
        if (!resposta.ok) throw new Error("Status " + resposta.status);
        voluntarios = await resposta.json();
        atualizarTabela(document.getElementById("buscaVoluntario").value);
    } catch (erro) {
        console.error("Erro ao carregar voluntários:", erro);
        const corpo = document.getElementById("tabelaVoluntarios");
        if (corpo) corpo.innerHTML = `<tr><td colspan="4">Não foi possível carregar os voluntários agora.</td></tr>`;
    }
}

function atualizarTabela(f = "") {
    const corpo = document.getElementById("tabelaVoluntarios");
    if (!corpo) return;
    corpo.innerHTML = "";

    voluntarios.filter(v => v.nome.toLowerCase().includes(f.toLowerCase())).forEach(v => {
        corpo.innerHTML += `
        <tr>
            <td>${v.id}</td>
            <td>${escaparHtml(v.nome)}</td>
            <td>${escaparHtml(v.disp)}</td>
            <td>
                <button class="btn-aviso" onclick="editarVol(${v.id})">Editar</button>
                <button class="btn-perigo" onclick="removerVol(${v.id})">Deletar</button>
            </td>
        </tr>`;
    });
}

async function salvarVol(e) {
    e.preventDefault();
    const id = document.getElementById("volId").value;
    const nome = document.getElementById("nomeVol").value;
    const disp = document.getElementById("dispVol").value;

    try {
        const resposta = await fetch(id ? `${API_VOLUNTARIOS}/${id}` : API_VOLUNTARIOS, {
            method: id ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nome, disp })
        });
        if (!resposta.ok) throw new Error("Status " + resposta.status);
        fecharModalVol();
        await carregarVoluntarios();
    } catch (erro) {
        console.error("Erro ao salvar voluntário:", erro);
        alert("Não foi possível salvar o voluntário.");
    }
}

async function editarVol(id) {
    try {
        const resposta = await fetch(`${API_VOLUNTARIOS}/${id}`);
        if (!resposta.ok) throw new Error("Status " + resposta.status);
        const v = await resposta.json();
        document.getElementById("volId").value = v.id;
        document.getElementById("nomeVol").value = v.nome;
        document.getElementById("dispVol").value = v.disp;
        document.getElementById("modalVolLabel").innerText = "Modificando Voluntário";
        document.getElementById("meuModalVol").classList.remove("escondido");
    } catch (erro) {
        console.error("Erro ao carregar voluntário:", erro);
        alert("Não foi possível carregar os dados do voluntário.");
    }
}

async function removerVol(id) {
    if (!confirm("Apagar mesmo?")) return;
    try {
        const resposta = await fetch(`${API_VOLUNTARIOS}/${id}`, { method: "DELETE" });
        if (!resposta.ok) throw new Error("Status " + resposta.status);
        await carregarVoluntarios();
    } catch (erro) {
        console.error("Erro ao apagar voluntário:", erro);
        alert("Não foi possível apagar o voluntário.");
    }
}

async function excluirTodosVoluntarios() {
    if (!confirm("Deletar a lista inteira de voluntários?")) return;
    try {
        const resposta = await fetch(API_VOLUNTARIOS, { method: "DELETE" });
        if (!resposta.ok) throw new Error("Status " + resposta.status);
        await carregarVoluntarios();
    } catch (erro) {
        console.error("Erro ao apagar voluntários:", erro);
        alert("Não foi possível apagar os voluntários.");
    }
}
