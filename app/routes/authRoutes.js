const express = require('express');
const UsuarioController = require('../controllers/UsuarioController');

// Montado em /usuario (ver server.js).
const router = express.Router();
const usuarioController = new UsuarioController();

router.post('/login', usuarioController.login);
router.post('/logout', usuarioController.logout);
router.get('/sessao', usuarioController.sessao);

module.exports = router;
