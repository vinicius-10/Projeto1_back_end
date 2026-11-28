const express = require('express');
const ComentarioController = require('./controllers/ComentarioController');
const PostagemController = require('./controllers/PostagemController');
const UsuarioController = require('./controllers/UsuarioController');
const {
  verificarAutenticacao,
  verificarAutenticacaoPagina
} = require('./middlewares/autenticacao');

const router = express.Router();
const comentarioController = new ComentarioController();
const postagemController = new PostagemController();
const usuarioController = new UsuarioController();

// Páginas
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

// Usuário
router.post('/usuario/cadastrar', usuarioController.cadastrar);
router.get('/usuario/listar', usuarioController.listar);
router.get('/usuario/detalhar/:id', usuarioController.detalhar);
router.post('/usuario/atualizar/:id', verificarAutenticacao, usuarioController.atualizar);
router.post('/usuario/excluir/:id', verificarAutenticacao, usuarioController.excluir);
router.post('/usuario/login', usuarioController.login);
router.post('/usuario/logout', usuarioController.logout);
router.get('/usuario/sessao', usuarioController.sessao);

// Postagem
router.post('/postagem/cadastrar', verificarAutenticacao, postagemController.cadastrar);
router.get('/postagem/listar', postagemController.listar);
router.get('/postagem/detalhar/:id', postagemController.detalhar);
router.post('/postagem/atualizar/:id', verificarAutenticacao, postagemController.atualizar);
router.post('/postagem/excluir/:id', verificarAutenticacao, postagemController.excluir);

// Comentário (sempre dentro de uma postagem; :id é o ID da postagem)
router.post(
  '/postagem/:id/comentario/cadastrar',
  verificarAutenticacao,
  comentarioController.cadastrar
);
router.get('/postagem/:id/comentario/listar', comentarioController.listarPorPostagem);
router.post(
  '/postagem/:id/comentario/atualizar/:comentarioId',
  verificarAutenticacao,
  comentarioController.atualizar
);
router.post(
  '/postagem/:id/comentario/excluir/:comentarioId',
  verificarAutenticacao,
  comentarioController.excluir
);

module.exports = router;
