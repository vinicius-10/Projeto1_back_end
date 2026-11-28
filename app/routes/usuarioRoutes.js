const express = require('express');
const UsuarioController = require('../controllers/UsuarioController');
const { verificarAutenticacao } = require('../middlewares/autenticacao');

// Montado em /usuario (ver server.js).
const router = express.Router();
const usuarioController = new UsuarioController();

router.post('/cadastrar', usuarioController.cadastrar);
router.get('/listar', usuarioController.listar);
router.get('/detalhar/:id', usuarioController.detalhar);
router.post('/atualizar/:id', verificarAutenticacao, usuarioController.atualizar);
router.post('/excluir/:id', verificarAutenticacao, usuarioController.excluir);

module.exports = router;
