const express = require('express');
const ComentarioController = require('./controllers/ComentarioController');
const PostagemController = require('./controllers/PostagemController');
const UsuarioController = require('./controllers/UsuarioController');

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

router.get('/criarPostagem', (req, res) => {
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
router.patch('/usuario/editar/:id', usuarioController.editar);
router.delete('/usuario/excluir/:id', usuarioController.excluir);

// Postagem
router.post('/postagem/cadastrar', postagemController.cadastrar);
router.get('/postagem/listar', postagemController.listar);
router.get('/postagem/detalhar/:id', postagemController.detalhar);
router.patch('/postagem/editar/:id', postagemController.editar);
router.delete('/postagem/excluir/:id', postagemController.excluir);

// Comentário (sempre dentro de uma postagem; :id é o ID da postagem)
router.post('/postagem/:id/comentario/cadastrar', comentarioController.cadastrar);
router.get('/postagem/:id/comentario/listar', comentarioController.listarPorPostagem);
router.patch(
  '/postagem/:id/comentario/editar/:comentarioId',
  comentarioController.editar
);
router.delete(
  '/postagem/:id/comentario/excluir/:comentarioId',
  comentarioController.excluir
);

module.exports = router;
