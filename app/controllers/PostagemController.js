const PostagemDao = require('../dao/PostagemDao');
const ComentarioDao = require('../dao/ComentarioDao');
const mongoose = require('mongoose');
const logger = require('../utils/logger');

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatarAutor(usuario) {
  return usuario
    ? {
        id: usuario._id,
        nome: usuario.nome,
        email: usuario.email
      }
    : null;
}

// postagem.usuario vem populado (consultaPorId faz populate).
function ehAutor(postagem, req) {
  return String(postagem.usuario?._id) === req.session.usuario.id;
}

class PostagemController {
  constructor(
    postagemDao = new PostagemDao(),
    comentarioDao = new ComentarioDao()
  ) {
    this.postagemDao = postagemDao;
    this.comentarioDao = comentarioDao;
    this.cadastrar = this.cadastrar.bind(this);
    this.listar = this.listar.bind(this);
    this.detalhar = this.detalhar.bind(this);
    this.editar = this.editar.bind(this);
    this.excluir = this.excluir.bind(this);
  }

  async listar(req, res) {
    if (!logger.registrarValidacao(
      req.query.q === undefined || typeof req.query.q === 'string',
      'Termo de busca como texto',
      'Consultar postagens'
    )) {
      return res.status(400).json({
        mensagem: 'O termo de busca deve ser um texto.'
      });
    }

    const termo = req.query.q?.trim();
    const filtro = termo
      ? {
          $or: [
            { titulo: { $regex: escaparRegex(termo), $options: 'i' } },
            { conteudo: { $regex: escaparRegex(termo), $options: 'i' } }
          ]
        }
      : {};

    try {
      const postagens = await this.postagemDao.consultaComAutor(filtro);

      return res.status(200).json({
        postagens: postagens.map((postagem) => ({
          id: postagem._id,
          titulo: postagem.titulo,
          conteudo: postagem.conteudo,
          usuario: formatarAutor(postagem.usuario),
          createdAt: postagem.createdAt
        }))
      });
    } catch (err) {
      logger.registrarErro(err, 'Consultar postagens');
      return res.status(500).json({
        mensagem: 'Erro ao consultar postagens.'
      });
    }
  }

  async detalhar(req, res) {
    const { id } = req.params;

    if (!logger.registrarValidacao(
      mongoose.isValidObjectId(id),
      'ID da postagem válido',
      'Consultar postagem'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um ID de postagem válido.'
      });
    }

    try {
      const postagem = await this.postagemDao.consultaPorId(id);

      if (!postagem) {
        return res.status(404).json({
          mensagem: 'Postagem não encontrada.'
        });
      }

      return res.status(200).json({
        postagem: {
          id: postagem._id,
          titulo: postagem.titulo,
          conteudo: postagem.conteudo,
          usuario: formatarAutor(postagem.usuario),
          createdAt: postagem.createdAt
        }
      });
    } catch (err) {
      logger.registrarErro(err, 'Consultar postagem');
      return res.status(500).json({
        mensagem: 'Erro ao consultar postagem.'
      });
    }
  }

  async editar(req, res) {
    const { id } = req.params;
    const { titulo, conteudo } = req.body || {};

    if (!logger.registrarValidacao(
      mongoose.isValidObjectId(id),
      'ID da postagem válido',
      'Editar postagem'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um ID de postagem válido.'
      });
    }

    if (!logger.registrarValidacao(
      typeof titulo === 'string' &&
        Boolean(titulo.trim()) &&
        typeof conteudo === 'string' &&
        Boolean(conteudo.trim()),
      'Título e conteúdo da postagem informados',
      'Editar postagem'
    )) {
      return res.status(400).json({
        mensagem: 'Informe o título e o conteúdo da postagem.'
      });
    }

    try {
      const existente = await this.postagemDao.consultaPorId(id);

      if (!existente) {
        return res.status(404).json({
          mensagem: 'Postagem não encontrada.'
        });
      }

      if (!logger.registrarValidacao(
        ehAutor(existente, req),
        'Usuário autenticado é o autor da postagem',
        'Editar postagem'
      )) {
        return res.status(403).json({
          mensagem: 'Você só pode editar suas próprias postagens.'
        });
      }

      const postagem = await this.postagemDao.atualiza(
        { _id: id },
        { titulo: titulo.trim(), conteudo: conteudo.trim() }
      );

      if (!postagem) {
        return res.status(404).json({
          mensagem: 'Postagem não encontrada.'
        });
      }

      return res.status(200).json({
        postagem: {
          id: postagem._id,
          titulo: postagem.titulo,
          conteudo: postagem.conteudo,
          updatedAt: postagem.updatedAt
        }
      });
    } catch (err) {
      logger.registrarErro(err, 'Editar postagem');

      if (err.name === 'ValidationError' || err.name === 'CastError') {
        logger.registrarValidacao(
          false,
          'Validação dos dados da postagem pelo Mongoose',
          'Editar postagem'
        );
        return res.status(400).json({
          mensagem: 'Os dados da postagem são inválidos.'
        });
      }

      return res.status(500).json({
        mensagem: 'Erro ao editar postagem.'
      });
    }
  }

  async excluir(req, res) {
    const { id } = req.params;

    if (!logger.registrarValidacao(
      mongoose.isValidObjectId(id),
      'ID da postagem válido',
      'Excluir postagem'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um ID de postagem válido.'
      });
    }

    try {
      const existente = await this.postagemDao.consultaPorId(id);

      if (!existente) {
        return res.status(404).json({
          mensagem: 'Postagem não encontrada.'
        });
      }

      if (!logger.registrarValidacao(
        ehAutor(existente, req),
        'Usuário autenticado é o autor da postagem',
        'Excluir postagem'
      )) {
        return res.status(403).json({
          mensagem: 'Você só pode excluir suas próprias postagens.'
        });
      }

      const postagem = await this.postagemDao.deleta({ _id: id });

      if (!postagem) {
        return res.status(404).json({
          mensagem: 'Postagem não encontrada.'
        });
      }

      await this.comentarioDao.deletaPorPostagem(postagem._id);

      return res.status(200).json({
        mensagem: 'Postagem excluída com sucesso.'
      });
    } catch (err) {
      logger.registrarErro(err, 'Excluir postagem');
      return res.status(500).json({
        mensagem: 'Erro ao excluir postagem.'
      });
    }
  }

  async cadastrar(req, res) {
    const { titulo, conteudo } = req.body || {};

    if (!logger.registrarValidacao(
      typeof titulo === 'string' &&
        Boolean(titulo.trim()) &&
        typeof conteudo === 'string' &&
        Boolean(conteudo.trim()),
      'Título e conteúdo informados',
      'Criar postagem'
    )) {
      return res.status(400).json({
        mensagem: 'Informe o título e o conteúdo da postagem.'
      });
    }

    try {
      // O autor é sempre o usuário da sessão.
      const postagem = await this.postagemDao.insere({
        titulo: titulo.trim(),
        conteudo: conteudo.trim(),
        usuario: req.session.usuario.id
      });

      return res.status(201).json({
        postagem: {
          id: postagem._id,
          titulo: postagem.titulo,
          conteudo: postagem.conteudo,
          usuario: req.session.usuario,
          createdAt: postagem.createdAt
        }
      });
    } catch (err) {
      if (err.name === 'ValidationError' || err.name === 'CastError') {
        logger.registrarValidacao(
          false,
          'Validação dos dados da postagem pelo Mongoose',
          'Criar postagem'
        );
        return res.status(400).json({
          mensagem: 'Os dados da postagem são inválidos.'
        });
      }

      logger.registrarErro(err, 'Criar postagem');
      return res.status(500).json({
        mensagem: 'Erro ao criar postagem.'
      });
    }
  }
}

module.exports = PostagemController;
