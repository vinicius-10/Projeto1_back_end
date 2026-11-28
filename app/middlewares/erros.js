// Respostas para rotas que não existem. Montados no fim do server.js,
// depois de todas as rotas.

// Rotas da API: as páginas esperam JSON.
function naoEncontradoApi(req, res) {
  return res.status(404).json({
    mensagem: 'Rota não encontrada.'
  });
}

// Demais caminhos: página de erro.
function naoEncontradoPagina(req, res) {
  return res.status(404).render('erro', {
    titulo: 'Página não encontrada',
    mensagem: 'O endereço acessado não existe.',
    usuario: req.session.usuario
  });
}

module.exports = { naoEncontradoApi, naoEncontradoPagina };
