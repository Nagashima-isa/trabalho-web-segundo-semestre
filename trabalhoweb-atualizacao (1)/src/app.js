const express = require('express');
const path = require('path');
const gatosRoutes = require('./routes/gatos');
const voluntariosRoutes = require('./routes/voluntarios');
const authRoutes = require('./routes/auth');
const adocoesRoutes = require('./routes/adocoes');

const app = express();
const raiz = path.join(__dirname, '..');

app.use(express.json());

app.use('/paginas', express.static(path.join(raiz, 'paginas')));
app.use('/js', express.static(path.join(raiz, 'js')));
app.use('/estilos', express.static(path.join(raiz, 'estilos')));
app.use('/imagens', express.static(path.join(raiz, 'imagens')));

app.use('/api/gatos', gatosRoutes);
app.use('/api/voluntarios', voluntariosRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/adocoes', adocoesRoutes);

app.get('/', (req, res) => res.redirect('/paginas/index.html'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

module.exports = app;
