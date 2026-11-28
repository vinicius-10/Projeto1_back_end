class Postagem {
  static colecao = 'postagens';

  // usuario é o ObjectId do autor.
  constructor({ titulo, conteudo, usuario }) {
    this.titulo = titulo;
    this.conteudo = conteudo;
    this.usuario = usuario;
    this.createdAt = new Date();
    this.updatedAt = this.createdAt;
  }
}

module.exports = Postagem;
