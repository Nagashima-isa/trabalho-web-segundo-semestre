const express = require('express');
const gatosModel = require('../models/gatosModel');
const adocoesModel = require('../models/adocoesModel');
const { exigirAdmin } = require('../middlewares');

const router = express.Router();

const DATA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;
const IMG_VALIDA = /^(https?:\/\/|\/imagens\/)/i;

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

// Confere se a data existe de verdade (ex.: recusa 2026-02-31)
function dataExiste(valor) {
  if (!DATA_VALIDA.test(valor)) return false;
  const d = new Date(valor + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valor;
}

function lerCampos(body) {
  const nome = texto(body?.nome);
  const descr = texto(body?.descr);
  const data_cgd = texto(body?.data_cgd);
  const histMedico = texto(body?.histMedico);
  const img = texto(body?.img);
  const dispo = [0, false, '0', 'false'].includes(body?.dispo) ? 0 : 1;

  if (nome.length < 2 || nome.length > 100) {
    return { erro: 'Informe o nome do gato (de 2 a 100 caracteres).' };
  }
  if (!descr || descr.length > 255) {
    return { erro: 'Informe a descrição (até 255 caracteres).' };
  }
  if (!dataExiste(data_cgd)) {
    return { erro: 'Informe uma data de chegada válida.' };
  }
  if (!histMedico || histMedico.length > 255) {
    return { erro: 'Informe o histórico médico (até 255 caracteres).' };
  }
  if (!IMG_VALIDA.test(img) || img.length > 500) {
    return { erro: 'A foto deve ser um endereço começando com http://, https:// ou /imagens/.' };
  }
  return { nome, descr, data_cgd, histMedico, img, dispo };
}

function lerId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ erro: 'ID inválido.' });
    return null;
  }
  return id;
}

// GET /api/gatos -> lista (pública: qualquer visitante vê os gatos)
router.get('/', async (req, res) => {
  res.json(await gatosModel.listar());
});

// GET /api/gatos/:id -> consulta individual
router.get('/:id', async (req, res) => {
  const id = lerId(req, res);
  if (id === null) return;
  const gato = await gatosModel.buscar(id);
  if (!gato) return res.status(404).json({ erro: 'Gato não encontrado.' });
  res.json(gato);
});

// POST /api/gatos -> cadastra (só administrador)
router.post('/', exigirAdmin, async (req, res) => {
  const campos = lerCampos(req.body);
  if (campos.erro) return res.status(400).json({ erro: campos.erro });
  res.status(201).json(await gatosModel.criar(campos));
});

// PUT /api/gatos/:id -> altera (só administrador)
router.put('/:id', exigirAdmin, async (req, res) => {
  const id = lerId(req, res);
  if (id === null) return;
  const campos = lerCampos(req.body);
  if (campos.erro) return res.status(400).json({ erro: campos.erro });

  // Regra de negócio: gato com adoção registrada não pode voltar a ficar disponível
  if (await adocoesModel.contarPorGato(id) > 0) campos.dispo = 0;

  const achou = await gatosModel.atualizar(id, campos);
  if (!achou) return res.status(404).json({ erro: 'Gato não encontrado.' });
  res.json({ id, ...campos });
});

// DELETE /api/gatos/:id -> exclui (só administrador), se não houver adoção
router.delete('/:id', exigirAdmin, async (req, res) => {
  const id = lerId(req, res);
  if (id === null) return;

  const gato = await gatosModel.buscar(id);
  if (!gato) return res.status(404).json({ erro: 'Gato não encontrado.' });

  if (await adocoesModel.contarPorGato(id) > 0) {
    return res.status(409).json({
      erro: 'Não é possível excluir: este gato tem uma adoção registrada. Cancele a adoção primeiro.'
    });
  }

  await gatosModel.remover(id);
  res.status(204).end();
});

module.exports = router;
