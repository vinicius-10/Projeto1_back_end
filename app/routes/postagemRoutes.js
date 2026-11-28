const express = require('express');
const PostagemController = require('../controllers/PostagemController');
const { verificarAutenticacao } = require('../middlewares/autenticacao');

// Montado em /postagem (ver server.js).
const router = express.Router();
const postagemController = new PostagemController();

router.post('/cadastrar', verificarAutenticacao, postagemController.cadastrar);
router.get('/listar', postagemController.listar);
router.get('/detalhar/:id', postagemController.detalhar);
router.post('/atualizar/:id', verificarAutenticacao, postagemController.atualizar);
router.post('/excluir/:id', verificarAutenticacao, postagemController.excluir);

module.exports = router;
