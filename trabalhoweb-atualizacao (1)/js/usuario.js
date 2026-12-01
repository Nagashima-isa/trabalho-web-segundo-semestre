(function () {
    const CSS = `
        .menu-usuario { position: relative; display: inline-block; margin: 0 5px; }
        .menu-usuario-botao { padding: 6px 12px; background: #198754; color: #fff; border: none;
            border-radius: 4px; font-size: 0.95rem; cursor: pointer; }
        .menu-usuario-lista { position: absolute; right: 0; top: calc(100% + 6px); min-width: 200px;
            background: #fff; border: 1px solid #dee2e6; border-radius: 6px; padding: 6px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 200; }
        .menu-usuario-lista button { display: block; width: 100%; text-align: left; padding: 8px 12px;
            background: transparent; border: none; border-radius: 4px; color: inherit;
            font-size: 0.9rem; cursor: pointer; }
        .menu-usuario-lista button:hover { background: #f1f3f5; }
        .menu-usuario-email { padding: 6px 12px 8px; margin-bottom: 4px; font-size: 0.8rem;
            color: #6c757d; border-bottom: 1px solid #dee2e6; word-break: break-all; }
        body.dark-theme .menu-usuario-lista { background: #1e1e1e; border-color: #2d2d2d; }
        body.dark-theme .menu-usuario-lista button:hover { background: #2d2d2d; }
        body.dark-theme .menu-usuario-email { border-color: #2d2d2d; }
    `;

    let usuarioAtual = null;
    let botaoNome = null;
    let textoEmail = null;

    function criar(tag, atributos = {}, texto = "") {
        const e = document.createElement(tag);
        Object.entries(atributos).forEach(([k, v]) => e.setAttribute(k, v));
        if (texto) e.textContent = texto;
        return e;
    }

    function primeiroNome(nome) { return nome.split(" ")[0]; }

    document.addEventListener("DOMContentLoaded", async () => {
        const linkLogin = document.querySelector('nav a[href="login.html"]');
        if (!linkLogin) return;

        try {
            const resposta = await fetch("/api/auth/me");
            if (!resposta.ok) return;
            usuarioAtual = (await resposta.json()).usuario;
        } catch (erro) {
            return; // sem servidor: mantém o link de Login
        }
        if (!usuarioAtual) return;

        document.head.appendChild(criar("style", {}, CSS));
        linkLogin.replaceWith(montarMenu());
    });

    function montarMenu() {
        const caixa = criar("span", { class: "menu-usuario" });
        botaoNome = criar("button", { type: "button", class: "menu-usuario-botao" },
            primeiroNome(usuarioAtual.nome) + " ▾");

        const lista = criar("div", { class: "menu-usuario-lista escondido" });
        textoEmail = criar("div", { class: "menu-usuario-email" }, usuarioAtual.email);
        const btnEditar = criar("button", { type: "button" }, "Editar meus dados");
        const btnExcluir = criar("button", { type: "button", style: "color:#b3261e;" }, "Excluir minha conta");
        const btnSair = criar("button", { type: "button" }, "Sair");
        lista.append(textoEmail, btnEditar, btnExcluir, btnSair);
        caixa.append(botaoNome, lista);

        botaoNome.addEventListener("click", (e) => {
            e.stopPropagation();
            lista.classList.toggle("escondido");
        });
        document.addEventListener("click", (e) => {
            if (!caixa.contains(e.target)) lista.classList.add("escondido");
        });
        btnEditar.addEventListener("click", () => {
            lista.classList.add("escondido");
            abrirModalEdicao();
        });
        btnExcluir.addEventListener("click", () => {
            lista.classList.add("escondido");
            excluirConta();
        });
        btnSair.addEventListener("click", sair);

        return caixa;
    }

    async function sair() {
        try {
            await fetch("/api/auth/logout", { method: "POST" });
        } finally {
            window.location.reload();
        }
    }

    async function excluirConta() {
        if (!confirm("Tem certeza que deseja excluir sua conta? Essa ação não pode ser desfeita.")) return;
        try {
            const resposta = await fetch("/api/auth/me", { method: "DELETE" });
            if (!resposta.ok) {
                const dados = await resposta.json().catch(() => ({}));
                alert(dados.erro || "Não foi possível excluir a conta.");
                return;
            }
            window.location.reload();
        } catch (erro) {
            console.error("Erro ao excluir conta:", erro);
            alert("Não foi possível conectar ao servidor.");
        }
    }

    function campo(rotulo, id, tipo, valor, extra = {}) {
        const grupo = criar("div", { class: "campo-grupo" });
        const input = criar("input", { type: tipo, id, ...extra });
        input.value = valor;
        grupo.append(criar("label", { for: id }, rotulo), input);
        return grupo;
    }

    function abrirModalEdicao() {
        const fundo = criar("div", { class: "fundo-modal" });
        const janela = criar("div", { class: "janela-modal shadow animate-fade" });

        const topo = criar("div", { class: "modal-topo" });
        const fechar = criar("button", { type: "button", class: "btn-fechar" }, "×");
        topo.append(criar("h3", {}, "Editar meus dados"), fechar);

        const corpo = criar("div", { class: "modal-corpo" });
        const form = criar("form");
        const erro = criar("p", { style: "color:#b3261e; margin-bottom:12px;", hidden: "" });
        const salvar = criar("button", { type: "submit", class: "btn btn-sucesso btn-largo" }, "Salvar");
        form.append(
            campo("Nome", "editNome", "text", usuarioAtual.nome, { required: "" }),
            campo("E-mail", "editEmail", "email", usuarioAtual.email, { required: "" }),
            campo("Nova senha (deixe em branco para manter a atual)", "editSenha", "password", "",
                { minlength: "6", autocomplete: "new-password" }),
            erro, salvar
        );
        corpo.appendChild(form);
        janela.append(topo, corpo);
        fundo.appendChild(janela);
        document.body.appendChild(fundo);

        const fecharModal = () => fundo.remove();
        fechar.addEventListener("click", fecharModal);
        fundo.addEventListener("click", (e) => { if (e.target === fundo) fecharModal(); });

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            erro.hidden = true;
            try {
                const resposta = await fetch("/api/auth/me", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        nome: document.getElementById("editNome").value,
                        email: document.getElementById("editEmail").value,
                        senha: document.getElementById("editSenha").value
                    })
                });
                const dados = await resposta.json().catch(() => ({}));
                if (!resposta.ok) {
                    erro.textContent = dados.erro || "Não foi possível salvar.";
                    erro.hidden = false;
                    return;
                }
                usuarioAtual = dados;
                botaoNome.textContent = primeiroNome(dados.nome) + " ▾";
                textoEmail.textContent = dados.email;
                fecharModal();
                alert("Dados atualizados!");
            } catch (e2) {
                console.error("Erro ao salvar usuário:", e2);
                erro.textContent = "Não foi possível conectar ao servidor.";
                erro.hidden = false;
            }
        });
    }
})();
