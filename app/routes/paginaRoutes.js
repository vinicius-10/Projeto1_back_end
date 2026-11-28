const express = require('express');
const { verificarAutenticacaoPagina } = require('../middlewares/autenticacao');

const router = express.Router();

router.get('/cadastroUsuario', (req, res) => {
  res.render('cadastroUsuario');
});

router.get('/login', (req, res) => {
  res.render('login');
});

router.get('/criarPostagem', verificarAutenticacaoPagina, (req, res) => {
  res.render('criarPostagem');
});

router.get(['/visualizarPostagens', '/'], (req, res) => {
  res.render('visualizarPostagens');
});

router.get('/visualizarPostagem/:id', (req, res) => {
  res.render('visualizarPostagem');
});

module.exports = router;
