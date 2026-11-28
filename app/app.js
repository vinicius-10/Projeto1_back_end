const db = require('./config/db');
const app = require('./server');
const logger = require('./utils/logger');

const PORT = process.env.PORT_SERVER || 3000;

db.conectar().then(() => {
  const servidor = app.listen(PORT, () => {
    console.log(`Servidor iniciado na porta ${PORT}`);
  });

  servidor.on('error', (erro) => {
    logger.registrarErro(erro, 'Iniciar servidor');
    console.error('Erro ao iniciar o servidor:', erro.message);
  });
})
.catch((err) => {
  logger.registrarErro(err, 'Conectar ao MongoDB');
  console.error('Não foi possível conectar ao MongoDB:', err.message);
  process.exitCode = 1;
});
