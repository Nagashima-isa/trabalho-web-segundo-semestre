const express = require('express');
const adocoesModel = require('../models/adocoesModel');
const gatosModel = require('../models/gatosModel');
const { exigirLogin } = require('../middlewares');

const router = express.Router();

const eAdmin = (usuario) => usuario.nivel === 'admin';

// GET /api/adocoes?gato=ID -> CONSULTA CRUZADA (adoção + gato + adotante)
// Administrador vê todas; usuário comum vê só as próprias.
router.get('/', exigirLogin, async (req, res) => {
  let idGato = null;
  if (req.query.gato !== undefined && req.query.gato !== '') {
    idGato = Number(req.query.gato);
    if (!Number.isInteger(idGato)) {
      return res.status(400).json({ erro: 'Filtro de gato inválido.' });
    }
  }
  const idUsuario = eAdmin(req.usuario) ? null : req.usuario.id;
  res.json(await adocoesModel.listar({ idGato, idUsuario }));
});

// POST /api/adocoes -> o usuário logado adota um gato
router.post('/', exigirLogin, async (req, res) => {
  const idGato = Number(req.body?.idGato);
  const digitos = typeof req.body?.telefone === 'string' ? req.body.telefone.replace(/\D/g, '') : '';

  if (!Number.isInteger(idGato)) return res.status(400).json({ erro: 'Gato inválido.' });
  if (digitos.length < 10 || digitos.length > 11) {
    return res.status(400).json({ erro: 'Informe um telefone válido com DDD.' });
  }

  const gato = await gatosModel.buscar(idGato);
  if (!gato) return res.status(404).json({ erro: 'Gato não encontrado.' });
  if (Number(gato.dispo) !== 1) return res.status(409).json({ erro: 'Este gato já foi adotado.' });

  try {
    const adocao = await adocoesModel.criar(idGato, req.usuario.id, digitos);
    await gatosModel.definirDisponivel(idGato, false);
    res.status(201).json(adocao);
  } catch (err) {
    if (/UNIQUE|ER_DUP_ENTRY/.test(`${err.code} ${err.message}`)) {
      return res.status(409).json({ erro: 'Este gato já foi adotado.' });
    }
    throw err;
  }
});

// DELETE /api/adocoes/:id -> cancela a adoção (dono dela ou administrador)
router.delete('/:id', exigirLogin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ erro: 'ID inválido.' });

  const adocao = await adocoesModel.buscar(id);
  if (!adocao) return res.status(404).json({ erro: 'Adoção não encontrada.' });

  if (!eAdmin(req.usuario) && adocao.idUsuario !== req.usuario.id) {
    return res.status(403).json({ erro: 'Você só pode cancelar as suas próprias adoções.' });
  }

  await adocoesModel.remover(id);
  await gatosModel.definirDisponivel(adocao.idGato, true);
  res.status(204).end();
});

module.exports = router;
