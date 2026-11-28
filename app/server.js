const express = require('express');
const path = require('node:path');
const session = require('express-session');
const paginaRoutes = require('./routes/paginaRoutes');
const authRoutes = require('./routes/authRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const postagemRoutes = require('./routes/postagemRoutes');
const comentarioRoutes = require('./routes/comentarioRoutes');
const { naoEncontradoApi, naoEncontradoPagina } = require('./middlewares/erros');

const app = express();

app.use(express.json());

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.use(session({
  secret: process.env.SECRET_KEY,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 // 1 hora
  }
}));

app.use('/', paginaRoutes);
app.use('/usuario', authRoutes);
app.use('/usuario', usuarioRoutes);
app.use('/postagem', postagemRoutes);
app.use('/postagem/:id/comentario', comentarioRoutes);

// Nenhuma rota acima respondeu: 404.
app.use(['/usuario', '/postagem'], naoEncontradoApi);
app.use(naoEncontradoPagina);

module.exports = app;
