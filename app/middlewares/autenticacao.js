const logger = require('../utils/logger');

// Para rotas da API: sem sessão, responde 401 em JSON.
function verificarAutenticacao(req, res, next) {
  if (!logger.registrarValidacao(
    Boolean(req.session.usuario),
    'Usuário autenticado',
    `${req.method} ${req.originalUrl}`
  )) {
    return res.status(401).json({
      mensagem: 'Faça login para realizar esta operação.'
    });
  }

  return next();
}

// Para páginas: sem sessão, redireciona para o login.
function verificarAutenticacaoPagina(req, res, next) {
  if (!logger.registrarValidacao(
    Boolean(req.session.usuario),
    'Usuário autenticado',
    `${req.method} ${req.originalUrl}`
  )) {
    return res.redirect('/login');
  }

  return next();
}

// Para login e cadastro: quem já está logado vai direto para as postagens.
function redirecionarSeAutenticado(req, res, next) {
  if (req.session.usuario) {
    return res.redirect('/visualizarPostagens');
  }

  return next();
}

module.exports = {
  verificarAutenticacao,
  verificarAutenticacaoPagina,
  redirecionarSeAutenticado
};
