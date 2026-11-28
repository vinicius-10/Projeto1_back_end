const { ObjectId } = require('mongodb');
const { obterBanco } = require('../config/db');
const Usuario = require('../models/Usuario');

class UsuarioDao {
  colecao() {
    return obterBanco().collection(Usuario.colecao);
  }

  async insere(dados) {
    const usuario = new Usuario(dados);
    const resultado = await this.colecao().insertOne(usuario);
    usuario._id = resultado.insertedId;
    return usuario;
  }

  async consulta(filtro = {}) {
    return this.colecao()
      .find(filtro, { projection: { senha: 0 } })
      .toArray();
  }

  async consultaPorId(id) {
    return this.colecao().findOne(
      { _id: new ObjectId(id) },
      { projection: { senha: 0 } }
    );
  }

  // Inclui a senha (hash): usado apenas no login.
  async consultaPorEmail(email) {
    return this.colecao().findOne({ email });
  }

  async atualiza(filtro, dados) {
    return this.colecao().findOneAndUpdate(
      filtro,
      { $set: { ...dados, updatedAt: new Date() } },
      { returnDocument: 'after', projection: { senha: 0 } }
    );
  }

  async deleta(filtro) {
    return this.colecao().findOneAndDelete(filtro);
  }
}

module.exports = UsuarioDao;
