const { obterBanco } = require('../config/db');
const Comentario = require('../models/Comentario');
const Usuario = require('../models/Usuario');

class ComentarioDao {
  colecao() {
    return obterBanco().collection(Comentario.colecao);
  }

  async insere(dados) {
    const comentario = new Comentario(dados);
    const resultado = await this.colecao().insertOne(comentario);
    comentario._id = resultado.insertedId;
    return comentario;
  }

  async consulta(filtro = {}) {
    return this.colecao().find(filtro).toArray();
  }

  // Junta os dados do autor (sem a senha) em "usuario".
  async consultaComAutor(filtro = {}) {
    return this.colecao()
      .aggregate([
        { $match: filtro },
        { $sort: { createdAt: 1 } },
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
      ])
      .toArray();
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

  async deletaPorPostagem(postagemId) {
    return this.colecao().deleteMany({ postagem: postagemId });
  }

  async deletaPorPostagens(postagemIds) {
    return this.colecao().deleteMany({ postagem: { $in: postagemIds } });
  }

  async deletaPorUsuario(usuarioId) {
    return this.colecao().deleteMany({ usuario: usuarioId });
  }
}

module.exports = ComentarioDao;
