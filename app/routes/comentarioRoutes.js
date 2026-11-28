const express = require('express');
const ComentarioController = require('../controllers/ComentarioController');
const { verificarAutenticacao } = require('../middlewares/autenticacao');

// Montado em /postagem/:id/comentario (ver server.js).
// mergeParams: true deixa o :id da postagem (definido no prefixo) disponível em req.params.
const router = express.Router({ mergeParams: true });
const comentarioController = new ComentarioController();

router.post('/cadastrar', verificarAutenticacao, comentarioController.cadastrar);
router.get('/listar', comentarioController.listarPorPostagem);
router.post('/atualizar/:comentarioId', verificarAutenticacao, comentarioController.atualizar);
router.post('/excluir/:comentarioId', verificarAutenticacao, comentarioController.excluir);

module.exports = router;
