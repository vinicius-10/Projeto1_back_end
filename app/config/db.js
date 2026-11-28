const { MongoClient } = require('mongodb');

const DB_URL = process.env.MONGO_URL_ATLAS; // conexão pelo Atlas
//const DB_URL = process.env.DB_URL; // conexão local

let cliente = null;
let banco = null;

// Conecta uma única vez; o banco usado é o informado na URL de conexão.
async function conectar() {
  if (!DB_URL) {
    throw new Error('Variável de ambiente MONGO_URL_ATLAS não definida.');
  }

  cliente = new MongoClient(DB_URL);
  await cliente.connect();
  banco = cliente.db();

  // Garante que não existam dois usuários com o mesmo email.
  await banco.collection('usuarios').createIndex({ email: 1 }, { unique: true });

  return banco;
}

function obterBanco() {
  if (!banco) {
    throw new Error('Banco de dados não conectado.');
  }

  return banco;
}

module.exports = { conectar, obterBanco };
