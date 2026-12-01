const express = require('express');
const voluntariosModel = require('../models/voluntariosModel');

const router = express.Router();

function lerCampos(body) {
  const nome = typeof body?.nome === 'string' ? body.nome.trim() : '';
  const disp = typeof body?.disp === 'string' ? body.disp.trim() : '';
  if (!nome || !disp || nome.length > 100 || disp.length > 100) return null;
  return { nome, disp };
}

router.get('/', async (req, res) => {
  res.json(await voluntariosModel.listar());
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ erro: 'ID inválido.' });
  const voluntario = await voluntariosModel.buscar(id);
  if (!voluntario) return res.status(404).json({ erro: 'Voluntário não encontrado.' });
  res.json(voluntario);
});

router.post('/', async (req, res) => {
  const campos = lerCampos(req.body);
  if (!campos) return res.status(400).json({ erro: 'Informe nome e disponibilidade (até 100 caracteres).' });
  const criado = await voluntariosModel.criar(campos.nome, campos.disp);
  res.status(201).json(criado);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const campos = lerCampos(req.body);
  if (!Number.isInteger(id)) return res.status(400).json({ erro: 'ID inválido.' });
  if (!campos) return res.status(400).json({ erro: 'Informe nome e disponibilidade (até 100 caracteres).' });
  const achou = await voluntariosModel.atualizar(id, campos.nome, campos.disp);
  if (!achou) return res.status(404).json({ erro: 'Voluntário não encontrado.' });
  res.json({ id, ...campos });
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ erro: 'ID inválido.' });
  const achou = await voluntariosModel.remover(id);
  if (!achou) return res.status(404).json({ erro: 'Voluntário não encontrado.' });
  res.status(204).end();
});

router.delete('/', async (req, res) => {
  await voluntariosModel.removerTodos();
  res.status(204).end();
});

module.exports = router;
