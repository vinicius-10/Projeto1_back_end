const crypto = require('node:crypto');
const { promisify } = require('node:util');

const scrypt = promisify(crypto.scrypt);
const TAMANHO_HASH = 64;

// Gera o hash no formato "sal:hash" (hex), usando o scrypt nativo do Node.
async function gerarHash(senha) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(senha, sal, TAMANHO_HASH);
  return `${sal}:${hash.toString('hex')}`;
}

async function compararSenha(senha, senhaArmazenada) {
  const [sal, hashHex] = String(senhaArmazenada || '').split(':');

  if (!sal || !hashHex) {
    return false;
  }

  const hashInformado = await scrypt(senha, sal, TAMANHO_HASH);
  const hashEsperado = Buffer.from(hashHex, 'hex');

  return hashEsperado.length === hashInformado.length &&
    crypto.timingSafeEqual(hashInformado, hashEsperado);
}

module.exports = { gerarHash, compararSenha };
