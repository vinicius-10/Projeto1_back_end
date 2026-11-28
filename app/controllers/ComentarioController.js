const { ObjectId } = require('mongodb');
const { idValido } = require('../utils/validacao');
const ComentarioDao = require('../dao/ComentarioDao');
const PostagemDao = require('../dao/PostagemDao');
const logger = require('../utils/logger');

class ComentarioController {
  constructor(
    comentarioDao = new ComentarioDao(),
    postagemDao = new PostagemDao()
  ) {
    this.comentarioDao = comentarioDao;
    this.postagemDao = postagemDao;
    this.listarPorPostagem = this.listarPorPostagem.bind(this);
    this.cadastrar = this.cadastrar.bind(this);
    this.atualizar = this.atualizar.bind(this);
    this.excluir = this.excluir.bind(this);
  }

  async listarPorPostagem(req, res) {
    const { id } = req.params;

    if (!logger.registrarValidacao(
      idValido(id),
      'ID da postagem válido',
      'Consultar comentários da postagem'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um ID de postagem válido.'
      });
    }

    try {
      const postagem = await this.postagemDao.consultaPorId(id);

      if (!logger.registrarValidacao(
        Boolean(postagem),
        'Postagem existente',
        'Consultar comentários da postagem'
      )) {
        return res.status(404).json({
          mensagem: 'Postagem não encontrada.'
        });
      }

      const comentarios = await this.comentarioDao.consultaComAutor({
        postagem: postagem._id
      });

      return res.status(200).json({
        comentarios: comentarios.map((comentario) => ({
          id: comentario._id,
          conteudo: comentario.conteudo,
          usuario: comentario.usuario
            ? {
                id: comentario.usuario._id,
                nome: comentario.usuario.nome,
                email: comentario.usuario.email
              }
            : null,
          createdAt: comentario.createdAt
        }))
      });
    } catch (err) {
      logger.registrarErro(err, 'Consultar comentários da postagem');
      return res.status(500).json({
        mensagem: 'Erro ao consultar comentários.'
      });
    }
  }

  async cadastrar(req, res) {
    const { id } = req.params;
    const { conteudo } = req.body || {};

    if (!logger.registrarValidacao(
      idValido(id),
      'ID da postagem válido',
      'Criar comentário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um ID de postagem válido.'
      });
    }

    if (!logger.registrarValidacao(
      typeof conteudo === 'string' && Boolean(conteudo.trim()),
      'Conteúdo do comentário informado',
      'Criar comentário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe o comentário.'
      });
    }

    try {
      const postagem = await this.postagemDao.consultaPorId(id);

      if (!logger.registrarValidacao(
        Boolean(postagem),
        'Postagem existente',
        'Criar comentário'
      )) {
        return res.status(404).json({
          mensagem: 'Postagem não encontrada.'
        });
      }

      // O autor é sempre o usuário da sessão.
      const comentario = await this.comentarioDao.insere({
        conteudo: conteudo.trim(),
        postagem: postagem._id,
        usuario: new ObjectId(req.session.usuario.id)
      });

      return res.status(201).json({
        comentario: {
          id: comentario._id,
          conteudo: comentario.conteudo,
          usuario: req.session.usuario,
          postagem: postagem._id,
          createdAt: comentario.createdAt
        }
      });
    } catch (err) {
      logger.registrarErro(err, 'Criar comentário');

      return res.status(500).json({
        mensagem: 'Erro ao criar comentário.'
      });
    }
  }

  async atualizar(req, res) {
    const { id, comentarioId } = req.params;
    const { conteudo } = req.body || {};

    if (!logger.registrarValidacao(
      idValido(id) && idValido(comentarioId),
      'IDs da postagem e do comentário válidos',
      'Atualizar comentário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe IDs válidos para a postagem e o comentário.'
      });
    }

    if (!logger.registrarValidacao(
      typeof conteudo === 'string' && Boolean(conteudo.trim()),
      'Conteúdo do comentário informado',
      'Atualizar comentário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe o comentário atualizado.'
      });
    }

    try {
      const [existente] = await this.comentarioDao.consulta({
        _id: new ObjectId(comentarioId),
        postagem: new ObjectId(id)
      });

      if (!logger.registrarValidacao(
        Boolean(existente),
        'Comentário existente na postagem',
        'Atualizar comentário'
      )) {
        return res.status(404).json({
          mensagem: 'Comentário não encontrado nesta postagem.'
        });
      }

      if (!logger.registrarValidacao(
        String(existente.usuario) === req.session.usuario.id,
        'Usuário autenticado é o autor do comentário',
        'Atualizar comentário'
      )) {
        return res.status(403).json({
          mensagem: 'Você só pode editar seus próprios comentários.'
        });
      }

      const comentario = await this.comentarioDao.atualiza(
        { _id: new ObjectId(comentarioId), postagem: new ObjectId(id) },
        { conteudo: conteudo.trim() }
      );

      if (!logger.registrarValidacao(
        Boolean(comentario),
        'Comentário existente na postagem',
        'Atualizar comentário'
      )) {
        return res.status(404).json({
          mensagem: 'Comentário não encontrado nesta postagem.'
        });
      }

      return res.status(200).json({
        comentario: {
          id: comentario._id,
          conteudo: comentario.conteudo,
          createdAt: comentario.createdAt,
          updatedAt: comentario.updatedAt
        }
      });
    } catch (err) {
      logger.registrarErro(err, 'Atualizar comentário');

      return res.status(500).json({
        mensagem: 'Erro ao editar comentário.'
      });
    }
  }

  async excluir(req, res) {
    const { id, comentarioId } = req.params;

    if (!logger.registrarValidacao(
      idValido(id) && idValido(comentarioId),
      'IDs da postagem e do comentário válidos',
      'Excluir comentário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe IDs válidos para a postagem e o comentário.'
      });
    }

    try {
      const [existente] = await this.comentarioDao.consulta({
        _id: new ObjectId(comentarioId),
        postagem: new ObjectId(id)
      });

      if (!logger.registrarValidacao(
        Boolean(existente),
        'Comentário existente na postagem',
        'Excluir comentário'
      )) {
        return res.status(404).json({
          mensagem: 'Comentário não encontrado nesta postagem.'
        });
      }

      if (!logger.registrarValidacao(
        String(existente.usuario) === req.session.usuario.id,
        'Usuário autenticado é o autor do comentário',
        'Excluir comentário'
      )) {
        return res.status(403).json({
          mensagem: 'Você só pode excluir seus próprios comentários.'
        });
      }

      const comentario = await this.comentarioDao.deleta({
        _id: new ObjectId(comentarioId),
        postagem: new ObjectId(id)
      });

      if (!logger.registrarValidacao(
        Boolean(comentario),
        'Comentário existente na postagem',
        'Excluir comentário'
      )) {
        return res.status(404).json({
          mensagem: 'Comentário não encontrado nesta postagem.'
        });
      }

      return res.status(200).json({
        mensagem: 'Comentário excluído com sucesso.'
      });
    } catch (err) {
      logger.registrarErro(err, 'Excluir comentário');

      return res.status(500).json({
        mensagem: 'Erro ao excluir comentário.'
      });
    }
  }
}

module.exports = ComentarioController;
