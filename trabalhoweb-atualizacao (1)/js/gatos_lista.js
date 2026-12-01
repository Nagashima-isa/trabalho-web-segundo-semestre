const headers = { "Content-Type": "application/json" };
let gatos = [];
let usuarioAtual = null;

document.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("buscaGatoLista").addEventListener("input", (e) => desenharGatos(e.target.value));
    document.getElementById("gridGatos").addEventListener("click", cliqueNoCard);
    document.getElementById("formInteresseAdocao").addEventListener("submit", enviarAdocao);
    document.getElementById("formGato").addEventListener("submit", salvarGato);

    await carregarUsuario();
    carregarGatos();
});

function ehAdmin() { return !!usuarioAtual && usuarioAtual.nivel === "admin"; }

async function carregarUsuario() {
    try {
        const resposta = await fetch("/api/auth/me");
        if (resposta.ok) usuarioAtual = (await resposta.json()).usuario;
    } catch (erro) {
        console.error("Erro ao verificar o login:", erro);
    }
    // O botão só aparece para administrador (a segurança de verdade está no back-end)
    document.getElementById("btnNovoGato").classList.toggle("escondido", !ehAdmin());
}

// ---------- Mensagens na tela ----------
function mostrarMensagem(texto, erro = false) {
    const caixa = document.getElementById("mensagemGlobal");
    caixa.textContent = texto;
    caixa.style.color = erro ? "#b3261e" : "#198754";
    caixa.hidden = !texto;
}

function mostrarErro(id, texto) {
    const caixa = document.getElementById(id);
    caixa.textContent = texto;
    caixa.hidden = !texto;
}

// Evita que texto vindo do banco seja interpretado como HTML
function escaparHtml(texto) {
    return String(texto).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

// ---------- Lista de gatos ----------
async function carregarGatos() {
    const grid = document.getElementById("gridGatos");
    try {
        const resposta = await fetch("/api/gatos");
        if (!resposta.ok) throw new Error("Status " + resposta.status);
        gatos = await resposta.json();
        desenharGatos(document.getElementById("buscaGatoLista").value);
    } catch (erro) {
        console.error("Erro ao carregar gatos:", erro);
        grid.innerHTML = "<p>Não foi possível carregar os gatinhos agora.</p>";
    }
}

function desenharGatos(filtro = "") {
    const d = document.getElementById("gridGatos");
    if (!d) return;
    d.innerHTML = "";

    gatos.filter(g => g.nome.toLowerCase().includes(filtro.toLowerCase())).forEach(g => {
        const disponivel = Number(g.dispo) === 1;
        const botaoAdotar = disponivel
            ? `<button class="btn-sucesso" data-acao="adotar" data-id="${g.id}">Quero Ele(a)</button>`
            : `<button class="btn-sucesso" disabled>Já adotado</button>`;
        const botoesAdmin = ehAdmin()
            ? `<div style="margin-top:8px;">
                   <button class="btn-aviso" data-acao="editar" data-id="${g.id}">Editar</button>
                   <button class="btn-perigo" data-acao="excluir" data-id="${g.id}">Excluir</button>
               </div>`
            : "";

        d.innerHTML += `
        <div class="gato-card">
            <img src="${escaparHtml(g.img)}" width="100%">
            <h3>${escaparHtml(g.nome)}</h3>
            <p>${escaparHtml(g.descr)}</p>
            <p><small>Saúde: ${escaparHtml(g.histMedico)}</small></p>
            ${botaoAdotar}
            ${botoesAdmin}
        </div>`;
    });
}

function cliqueNoCard(e) {
    const botao = e.target.closest("button[data-acao]");
    if (!botao) return;
    const id = Number(botao.dataset.id);
    if (botao.dataset.acao === "adotar") abrirModalAdocao(id);
    if (botao.dataset.acao === "editar") abrirModalGato(id);
    if (botao.dataset.acao === "excluir") excluirGato(id);
}

// ---------- Adoção (cria o vínculo gato + usuário logado) ----------
function abrirModalAdocao(id) {
    if (!usuarioAtual) {
        alert("Faça login para adotar um gatinho.");
        window.location.href = "login.html";
        return;
    }
    const gato = gatos.find(g => g.id === id);
    if (!gato) return;

    document.getElementById("formInteresseAdocao").reset();
    mostrarErro("erroAdocao", "");
    document.getElementById("idGatoAdocao").value = gato.id;
    document.getElementById("nomeGatoModal").innerText = gato.nome;
    document.getElementById("nomeInteressado").value = usuarioAtual.nome;
    document.getElementById("meuModalAdocao").classList.remove("escondido");
}
function fecharModalAdocao() { document.getElementById("meuModalAdocao").classList.add("escondido"); }

async function enviarAdocao(e) {
    e.preventDefault();
    mostrarErro("erroAdocao", "");

    const idGato = Number(document.getElementById("idGatoAdocao").value);
    const telefone = document.getElementById("telInteressado").value.trim();
    const digitos = telefone.replace(/\D/g, "");

    // Validação no front-end (o back-end valida de novo)
    if (digitos.length < 10 || digitos.length > 11) {
        mostrarErro("erroAdocao", "Informe um telefone válido com DDD, por exemplo (12) 91234-5678.");
        return;
    }

    try {
        const resposta = await fetch("/api/adocoes", {
            method: "POST",
            headers,
            body: JSON.stringify({ idGato, telefone })
        });
        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) {
            mostrarErro("erroAdocao", dados.erro || "Não foi possível registrar a adoção.");
            return;
        }
        fecharModalAdocao();
        mostrarMensagem("Adoção registrada com sucesso! Você pode acompanhá-la na página Adoções.");
        await carregarGatos();
    } catch (erro) {
        console.error("Erro ao registrar adoção:", erro);
        mostrarErro("erroAdocao", "Não foi possível conectar ao servidor.");
    }
}

// ---------- CRUD de gatos (administrador) ----------
function abrirModalNovoGato() {
    document.getElementById("formGato").reset();
    document.getElementById("gatoId").value = "";
    document.getElementById("gatoDispo").checked = true;
    mostrarErro("erroGato", "");
    document.getElementById("modalGatoLabel").innerText = "Adicionar Gato";
    document.getElementById("meuModalGato").classList.remove("escondido");
}
function fecharModalGato() { document.getElementById("meuModalGato").classList.add("escondido"); }

// Busca o registro no servidor (GET /api/gatos/:id) para preencher o formulário
async function abrirModalGato(id) {
    try {
        const resposta = await fetch(`/api/gatos/${id}`);
        if (!resposta.ok) throw new Error("Status " + resposta.status);
        const g = await resposta.json();

        document.getElementById("formGato").reset();
        mostrarErro("erroGato", "");
        document.getElementById("gatoId").value = g.id;
        document.getElementById("gatoNome").value = g.nome;
        document.getElementById("gatoDescr").value = g.descr;
        document.getElementById("gatoData").value = g.data_cgd;
        document.getElementById("gatoHist").value = g.histMedico;
        document.getElementById("gatoImg").value = g.img;
        document.getElementById("gatoDispo").checked = Number(g.dispo) === 1;
        document.getElementById("modalGatoLabel").innerText = "Modificando Gato";
        document.getElementById("meuModalGato").classList.remove("escondido");
    } catch (erro) {
        console.error("Erro ao carregar gato:", erro);
        mostrarMensagem("Não foi possível carregar os dados do gato.", true);
    }
}

function validarGato(g) {
    if (g.nome.length < 2 || g.nome.length > 100) return "O nome deve ter de 2 a 100 caracteres.";
    if (!g.descr || g.descr.length > 255) return "Informe a descrição (até 255 caracteres).";
    if (!g.data_cgd) return "Informe a data de chegada.";
    if (!g.histMedico || g.histMedico.length > 255) return "Informe o histórico médico (até 255 caracteres).";
    if (!/^(https?:\/\/|\/imagens\/)/i.test(g.img)) {
        return "A foto deve ser um endereço começando com http://, https:// ou /imagens/.";
    }
    return "";
}

async function salvarGato(e) {
    e.preventDefault();
    mostrarErro("erroGato", "");

    const id = document.getElementById("gatoId").value;
    const corpo = {
        nome: document.getElementById("gatoNome").value.trim(),
        descr: document.getElementById("gatoDescr").value.trim(),
        data_cgd: document.getElementById("gatoData").value,
        histMedico: document.getElementById("gatoHist").value.trim(),
        img: document.getElementById("gatoImg").value.trim(),
        dispo: document.getElementById("gatoDispo").checked ? 1 : 0
    };

    const erroValidacao = validarGato(corpo);
    if (erroValidacao) {
        mostrarErro("erroGato", erroValidacao);
        return;
    }

    try {
        const resposta = await fetch(id ? `/api/gatos/${id}` : "/api/gatos", {
            method: id ? "PUT" : "POST",
            headers,
            body: JSON.stringify(corpo)
        });
        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) {
            mostrarErro("erroGato", dados.erro || "Não foi possível salvar o gato.");
            return;
        }
        fecharModalGato();
        mostrarMensagem(id ? "Gato atualizado com sucesso!" : "Gato cadastrado com sucesso!");
        await carregarGatos();
    } catch (erro) {
        console.error("Erro ao salvar gato:", erro);
        mostrarErro("erroGato", "Não foi possível conectar ao servidor.");
    }
}

async function excluirGato(id) {
    const gato = gatos.find(g => g.id === id);
    if (!confirm(`Excluir o gato ${gato ? gato.nome : ""}? Essa ação não pode ser desfeita.`)) return;

    try {
        const resposta = await fetch(`/api/gatos/${id}`, { method: "DELETE" });
        if (!resposta.ok) {
            const dados = await resposta.json().catch(() => ({}));
            mostrarMensagem(dados.erro || "Não foi possível excluir o gato.", true);
            return;
        }
        mostrarMensagem("Gato excluído com sucesso.");
        await carregarGatos();
    } catch (erro) {
        console.error("Erro ao excluir gato:", erro);
        mostrarMensagem("Não foi possível conectar ao servidor.", true);
    }
}
