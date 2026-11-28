const fs = require('node:fs');
const path = require('node:path');

const logDirectory = path.join(__dirname, '../logs');

// Data e horário locais, ex.: "27/11/2026 21:09:43".
function dataHoraAtual() {
  const agora = new Date();
  return agora.toLocaleDateString('pt-BR') + ' ' + agora.toLocaleTimeString('pt-BR');
}

// Uma falha ao gravar o log não pode derrubar a requisição: avisa no console.
function gravarLog(nomeArquivo, linha) {
  try {
    fs.mkdirSync(logDirectory, { recursive: true });
    fs.appendFileSync(path.join(logDirectory, nomeArquivo), linha);
  } catch (erro) {
    console.error(`Não foi possível gravar em ${nomeArquivo}:`, erro.message);
  }
}

function registrarErro(erro, operacao) {
  const tipo = erro instanceof Error ? erro.name : typeof erro;
  const mensagem = erro instanceof Error ? erro.message : String(erro);

  const log = dataHoraAtual() + ' - ' + tipo + ' - ' + mensagem + ' - Operação: ' + operacao + '\n';
  gravarLog('errors.log', log);
}

function registrarValidacao(passou, validacao, operacao) {
  const resultado = passou ? 'APROVADA' : 'REPROVADA';
  const log =
    dataHoraAtual() +
    ' - Validação ' +
    resultado +
    ' - ' +
    validacao +
    ' - Operação: ' +
    operacao +
    '\n';

  gravarLog('validations.log', log);
  return passou;
}

module.exports = { registrarErro, registrarValidacao };
