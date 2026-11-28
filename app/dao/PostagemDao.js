const { ObjectId } = require('mongodb');
const { obterBanco } = require('../config/db');
const Postagem = require('../models/Postagem');
const Usuario = require('../models/Usuario');

// Junta os dados do autor (sem a senha) em "usuario".
const JUNTAR_AUTOR = [
  {
    $lookup: {
      from: Usuario.colecao,
      localField: 'usuario',
      foreignField: '_id',
      as: 'usuario'
    }
  },
  { $unwind: { path: '$usuario', preserveNullAndEmptyArrays: true } },
  { $project: { 'usuario.senha': 0 } }
];

class PostagemDao {
  colecao() {
    return obterBanco().collection(Postagem.colecao);
  }

  async insere(dados) {
    const postagem = new Postagem(dados);
    const resultado = await this.colecao().insertOne(postagem);
    postagem._id = resultado.insertedId;
    return postagem;
  }

  async consulta(filtro = {}) {
    return this.colecao().find(filtro).toArray();
  }

  async consultaComAutor(filtro = {}) {
    return this.colecao()
      .aggregate([{ $match: filtro }, { $sort: { createdAt: -1 } }, ...JUNTAR_AUTOR])
      .toArray();
  }

  async consultaPorId(id) {
    const [postagem] = await this.colecao()
      .aggregate([{ $match: { _id: new ObjectId(id) } }, ...JUNTAR_AUTOR])
      .toArray();
    return postagem || null;
  }

  async atualiza(filtro, dados) {
    return this.colecao().findOneAndUpdate(
      filtro,
      { $set: { ...dados, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
  }

  async deleta(filtro) {
    return this.colecao().findOneAndDelete(filtro);
  }

  async deletaPorUsuario(usuarioId) {
    return this.colecao().deleteMany({ usuario: usuarioId });
  }
}

module.exports = PostagemDao;
