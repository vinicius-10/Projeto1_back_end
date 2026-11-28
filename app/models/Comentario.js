class Comentario {
  static colecao = 'comentarios';

  // usuario e postagem são ObjectIds.
  constructor({ conteudo, usuario, postagem }) {
    this.conteudo = conteudo;
    this.usuario = usuario;
    this.postagem = postagem;
    this.createdAt = new Date();
    this.updatedAt = this.createdAt;
  }
}

module.exports = Comentario;
