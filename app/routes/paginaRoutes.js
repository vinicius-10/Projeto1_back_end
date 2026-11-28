const express = require('express');
const PaginaController = require('../controllers/PaginaController');
const {
  verificarAutenticacaoPagina,
  redirecionarSeAutenticado
} = require('../middlewares/autenticacao');

const router = express.Router();
const paginaController = new PaginaController();

router.get('/cadastroUsuario', redirecionarSeAutenticado, paginaController.cadastroUsuario);
router.get('/login', redirecionarSeAutenticado, paginaController.login);
router.get('/criarPostagem', verificarAutenticacaoPagina, paginaController.criarPostagem);
router.get(['/visualizarPostagens', '/'], paginaController.visualizarPostagens);
router.get('/visualizarPostagem/:id', paginaController.visualizarPostagem);

module.exports = router;
