// Renderiza as views. Os dados vêm da sessão e da URL; postagens e
// comentários continuam sendo carregados pela própria página via API JSON.
class PaginaController {
  constructor() {
    this.cadastroUsuario = this.cadastroUsuario.bind(this);
    this.login = this.login.bind(this);
    this.criarPostagem = this.criarPostagem.bind(this);
    this.visualizarPostagens = this.visualizarPostagens.bind(this);
    this.visualizarPostagem = this.visualizarPostagem.bind(this);
  }

  cadastroUsuario(req, res) {
    res.render('cadastroUsuario');
  }

  login(req, res) {
    res.render('login');
  }

  criarPostagem(req, res) {
    res.render('criarPostagem', {
      usuario: req.session.usuario
    });
  }

  visualizarPostagens(req, res) {
    res.render('visualizarPostagens', {
      usuario: req.session.usuario
    });
  }

  visualizarPostagem(req, res) {
    res.render('visualizarPostagem', {
      postagemId: req.params.id,
      usuario: req.session.usuario
    });
  }
}

module.exports = PaginaController;
