const express = require('express');
const gatosModel = require('../models/gatosModel');

const router = express.Router();

router.get('/', async (req, res) => {
  const gatos = await gatosModel.listar();
  res.json(gatos);
});

module.exports = router;
