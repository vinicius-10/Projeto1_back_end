class Usuario {
  static colecao = 'usuarios';

  constructor({ nome, email, senha }) {
    this.nome = nome;
    this.email = email;
    this.senha = senha;
    this.createdAt = new Date();
    this.updatedAt = this.createdAt;
  }
}

module.exports = Usuario;
