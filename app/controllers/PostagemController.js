const PostagemDao = require('../dao/PostagemDao');
const ComentarioDao = require('../dao/ComentarioDao');
const UsuarioDao = require('../dao/UsuarioDao');
const mongoose = require('mongoose');
const logger = require('../utils/logger');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

class PostagemController {
  constructor(
    postagemDao = new PostagemDao(),
    usuarioDao = new UsuarioDao(),
    comentarioDao = new ComentarioDao()
  ) {
    this.postagemDao = postagemDao;
    this.usuarioDao = usuarioDao;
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
          usuario: postagem.usuario
            ? {
                nome: postagem.usuario.nome,
                email: postagem.usuario.email
              }
            : null,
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
          usuario: postagem.usuario
            ? {
                nome: postagem.usuario.nome,
                email: postagem.usuario.email
              }
            : null,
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
    const { titulo, conteudo, email } = req.body || {};

    if (!logger.registrarValidacao(
      typeof titulo === 'string' &&
        Boolean(titulo.trim()) &&
        typeof conteudo === 'string' &&
        Boolean(conteudo.trim()) &&
        typeof email === 'string' &&
        Boolean(email.trim()),
      'Título, conteúdo e email informados',
      'Criar postagem'
    )) {
      return res.status(400).json({
        mensagem: 'Informe título, conteúdo e o email do usuário.'
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    if (!logger.registrarValidacao(
      EMAIL_PATTERN.test(emailNormalizado),
      'Formato do email válido',
      'Criar postagem'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um email válido.'
      });
    }

    try {
      const usuarios = await this.usuarioDao.consulta({ email: emailNormalizado });

      if (usuarios.length === 0) {
        return res.status(404).json({
          mensagem: 'O usuário informado não foi encontrado.'
        });
      }

      const postagem = await this.postagemDao.insere({
        titulo: titulo.trim(),
        conteudo: conteudo.trim(),
        usuario: usuarios[0]._id
      });

      return res.status(201).json({
        postagem: {
          id: postagem._id,
          titulo: postagem.titulo,
          conteudo: postagem.conteudo,
          usuario: emailNormalizado,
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
