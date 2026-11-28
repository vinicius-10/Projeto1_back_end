const mongoose = require('mongoose');
const UsuarioDao = require('../dao/UsuarioDao');
const PostagemDao = require('../dao/PostagemDao');
const ComentarioDao = require('../dao/ComentarioDao');
const logger = require('../utils/logger');
const { gerarHash, compararSenha } = require('../utils/senha');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatarUsuario(usuario) {
  return {
    id: usuario._id,
    nome: usuario.nome,
    email: usuario.email,
    createdAt: usuario.createdAt,
    updatedAt: usuario.updatedAt
  };
}

class UsuarioController {
  constructor(
    usuarioDao = new UsuarioDao(),
    postagemDao = new PostagemDao(),
    comentarioDao = new ComentarioDao()
  ) {
    this.usuarioDao = usuarioDao;
    this.postagemDao = postagemDao;
    this.comentarioDao = comentarioDao;
    this.cadastrar = this.cadastrar.bind(this);
    this.listar = this.listar.bind(this);
    this.detalhar = this.detalhar.bind(this);
    this.editar = this.editar.bind(this);
    this.excluir = this.excluir.bind(this);
    this.login = this.login.bind(this);
    this.logout = this.logout.bind(this);
    this.sessao = this.sessao.bind(this);
  }

  async cadastrar(req, res) {
    const { nome, email, senha, confirmarSenha } = req.body || {};

    if (!logger.registrarValidacao(
      typeof nome === 'string' &&
        Boolean(nome.trim()) &&
        typeof email === 'string' &&
        Boolean(email.trim()) &&
        typeof senha === 'string' &&
        Boolean(senha.trim()) &&
        typeof confirmarSenha === 'string' &&
        Boolean(confirmarSenha.trim()),
      'Nome, email, senha e confirmação informados',
      'Cadastrar usuário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe nome, email, senha e confirmação da senha.'
      });
    }

    if (!logger.registrarValidacao(
      EMAIL_PATTERN.test(email.trim()),
      'Formato do email válido',
      'Cadastrar usuário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um email válido.'
      });
    }

    if (!logger.registrarValidacao(
      senha.length >= 6,
      'Senha com pelo menos 6 caracteres',
      'Cadastrar usuário'
    )) {
      return res.status(400).json({
        mensagem: 'A senha deve ter pelo menos 6 caracteres.'
      });
    }

    if (!logger.registrarValidacao(
      senha === confirmarSenha,
      'Senha e confirmação coincidem',
      'Cadastrar usuário'
    )) {
      return res.status(400).json({
        mensagem: 'A senha e a confirmação não coincidem.'
      });
    }

    try {
      const usuario = await this.usuarioDao.insere({
        nome,
        email,
        senha: await gerarHash(senha)
      });

      return res.status(201).json({
        usuario: {
          id: usuario._id,
          nome: usuario.nome,
          email: usuario.email,
          createdAt: usuario.createdAt
        }
      });
    } catch (err) {
      logger.registrarErro(err, 'Cadastrar usuário');

      if (err.code === 11000) {
        return res.status(409).json({
          mensagem: 'Já existe um usuário cadastrado com este email.'
        });
      }

      if (err.name === 'ValidationError') {
        logger.registrarValidacao(
          false,
          'Validação dos dados do usuário pelo Mongoose',
          'Cadastrar usuário'
        );
        return res.status(400).json({
          mensagem: 'Os dados do usuário são inválidos.'
        });
      }

      return res.status(500).json({
        mensagem: 'Erro ao cadastrar usuário.'
      });
    }
  }

  async listar(req, res) {
    try {
      const usuarios = await this.usuarioDao.consulta();

      return res.status(200).json({
        usuarios: usuarios.map(formatarUsuario)
      });
    } catch (err) {
      logger.registrarErro(err, 'Consultar usuários');
      return res.status(500).json({
        mensagem: 'Erro ao consultar usuários.'
      });
    }
  }

  async detalhar(req, res) {
    const { id } = req.params;

    if (!logger.registrarValidacao(
      mongoose.isValidObjectId(id),
      'ID do usuário válido',
      'Consultar usuário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um ID de usuário válido.'
      });
    }

    try {
      const usuario = await this.usuarioDao.consultaPorId(id);

      if (!usuario) {
        return res.status(404).json({
          mensagem: 'Usuário não encontrado.'
        });
      }

      return res.status(200).json({
        usuario: formatarUsuario(usuario)
      });
    } catch (err) {
      logger.registrarErro(err, 'Consultar usuário');
      return res.status(500).json({
        mensagem: 'Erro ao consultar usuário.'
      });
    }
  }

  async editar(req, res) {
    const { id } = req.params;
    const { nome, email, senha, confirmarSenha } = req.body || {};
    const dados = {};

    if (!logger.registrarValidacao(
      mongoose.isValidObjectId(id),
      'ID do usuário válido',
      'Editar usuário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um ID de usuário válido.'
      });
    }

    if (!logger.registrarValidacao(
      id === req.session.usuario.id,
      'Usuário autenticado edita a própria conta',
      'Editar usuário'
    )) {
      return res.status(403).json({
        mensagem: 'Você só pode editar a sua própria conta.'
      });
    }

    if (!logger.registrarValidacao(
      nome !== undefined || email !== undefined || senha !== undefined,
      'Ao menos um campo (nome, email ou senha) informado',
      'Editar usuário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe ao menos um campo para atualizar: nome, email ou senha.'
      });
    }

    if (nome !== undefined) {
      if (!logger.registrarValidacao(
        typeof nome === 'string' && Boolean(nome.trim()),
        'Nome do usuário não vazio',
        'Editar usuário'
      )) {
        return res.status(400).json({
          mensagem: 'O nome não pode ficar vazio.'
        });
      }

      dados.nome = nome.trim();
    }

    if (email !== undefined) {
      if (!logger.registrarValidacao(
        typeof email === 'string' && EMAIL_PATTERN.test(email.trim()),
        'Formato do email válido',
        'Editar usuário'
      )) {
        return res.status(400).json({
          mensagem: 'Informe um email válido.'
        });
      }

      dados.email = email.trim().toLowerCase();
    }

    if (senha !== undefined) {
      if (!logger.registrarValidacao(
        typeof senha === 'string' && senha.length >= 6,
        'Senha com pelo menos 6 caracteres',
        'Editar usuário'
      )) {
        return res.status(400).json({
          mensagem: 'A senha deve ter pelo menos 6 caracteres.'
        });
      }

      if (!logger.registrarValidacao(
        senha === confirmarSenha,
        'Senha e confirmação coincidem',
        'Editar usuário'
      )) {
        return res.status(400).json({
          mensagem: 'A senha e a confirmação não coincidem.'
        });
      }

    }

    try {
      if (senha !== undefined) {
        dados.senha = await gerarHash(senha);
      }

      const usuario = await this.usuarioDao.atualiza({ _id: id }, dados);

      if (!usuario) {
        return res.status(404).json({
          mensagem: 'Usuário não encontrado.'
        });
      }

      // Mantém nome/email da sessão iguais aos do banco.
      req.session.usuario.nome = usuario.nome;
      req.session.usuario.email = usuario.email;

      return res.status(200).json({
        usuario: formatarUsuario(usuario)
      });
    } catch (err) {
      logger.registrarErro(err, 'Editar usuário');

      if (err.code === 11000) {
        return res.status(409).json({
          mensagem: 'Já existe um usuário cadastrado com este email.'
        });
      }

      if (err.name === 'ValidationError' || err.name === 'CastError') {
        logger.registrarValidacao(
          false,
          'Validação dos dados do usuário pelo Mongoose',
          'Editar usuário'
        );
        return res.status(400).json({
          mensagem: 'Os dados do usuário são inválidos.'
        });
      }

      return res.status(500).json({
        mensagem: 'Erro ao editar usuário.'
      });
    }
  }

  async excluir(req, res) {
    const { id } = req.params;

    if (!logger.registrarValidacao(
      mongoose.isValidObjectId(id),
      'ID do usuário válido',
      'Excluir usuário'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um ID de usuário válido.'
      });
    }

    if (!logger.registrarValidacao(
      id === req.session.usuario.id,
      'Usuário autenticado exclui a própria conta',
      'Excluir usuário'
    )) {
      return res.status(403).json({
        mensagem: 'Você só pode excluir a sua própria conta.'
      });
    }

    try {
      const usuario = await this.usuarioDao.deleta({ _id: id });

      if (!usuario) {
        return res.status(404).json({
          mensagem: 'Usuário não encontrado.'
        });
      }

      // Cascata manual: comentários nas postagens do usuário, as postagens
      // dele e os comentários que ele fez em postagens de outros.
      const postagens = await this.postagemDao.consulta({ usuario: usuario._id });
      await this.comentarioDao.deletaPorPostagens(postagens.map((p) => p._id));
      await this.postagemDao.deletaPorUsuario(usuario._id);
      await this.comentarioDao.deletaPorUsuario(usuario._id);

      // A conta não existe mais: encerra a sessão.
      req.session.destroy((erroSessao) => {
        if (erroSessao) {
          logger.registrarErro(erroSessao, 'Excluir usuário');
        }

        res.clearCookie('connect.sid');
        return res.status(200).json({
          mensagem: 'Usuário excluído com sucesso.'
        });
      });
    } catch (err) {
      logger.registrarErro(err, 'Excluir usuário');
      return res.status(500).json({
        mensagem: 'Erro ao excluir usuário.'
      });
    }
  }

  async login(req, res) {
    const { email, senha } = req.body || {};

    if (!logger.registrarValidacao(
      typeof email === 'string' &&
        Boolean(email.trim()) &&
        typeof senha === 'string' &&
        Boolean(senha.trim()),
      'Email e senha informados',
      'Login'
    )) {
      return res.status(400).json({
        mensagem: 'Informe email e senha.'
      });
    }

    if (!logger.registrarValidacao(
      EMAIL_PATTERN.test(email.trim()),
      'Formato do email válido',
      'Login'
    )) {
      return res.status(400).json({
        mensagem: 'Informe um email válido.'
      });
    }

    try {
      const usuario = await this.usuarioDao.consultaPorEmail(
        email.trim().toLowerCase()
      );
      const senhaCorreta = usuario
        ? await compararSenha(senha, usuario.senha)
        : false;

      // Mesma mensagem para email inexistente e senha errada.
      if (!logger.registrarValidacao(
        senhaCorreta,
        'Credenciais de login corretas',
        'Login'
      )) {
        return res.status(401).json({
          mensagem: 'Email ou senha incorretos.'
        });
      }

      // Gera um novo ID de sessão ao autenticar.
      await new Promise((resolve, reject) => {
        req.session.regenerate((err) => (err ? reject(err) : resolve()));
      });

      req.session.usuario = {
        id: String(usuario._id),
        nome: usuario.nome,
        email: usuario.email
      };

      return res.status(200).json({
        usuario: req.session.usuario
      });
    } catch (err) {
      logger.registrarErro(err, 'Login');
      return res.status(500).json({
        mensagem: 'Erro ao realizar login.'
      });
    }
  }

  logout(req, res) {
    req.session.destroy((err) => {
      if (err) {
        logger.registrarErro(err, 'Logout');
        return res.status(500).json({
          mensagem: 'Erro ao encerrar a sessão.'
        });
      }

      res.clearCookie('connect.sid');
      return res.status(200).json({
        mensagem: 'Sessão encerrada com sucesso.'
      });
    });
  }

  sessao(req, res) {
    if (!req.session.usuario) {
      return res.status(401).json({
        mensagem: 'Nenhum usuário autenticado.'
      });
    }

    return res.status(200).json({
      usuario: req.session.usuario
    });
  }
}

module.exports = UsuarioController;
