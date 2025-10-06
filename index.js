const aedes = require("aedes")();
const mqtt = require("mqtt");
const { createServer } = require("net");
const mysql = require("mysql2");

// conexão mysql
const pool = mysql.createPool({
  host: "localhost",
  user: "alunods",
  password: "senai@604",
  database: "mqtt",
});

// configuração do Broker Mqtt
const server = createServer(aedes.handle);
const PORT = 1883;
server.listen(PORT, () => {
  console.log(`Broker mqtt rodando na porta ${PORT}`);
});

// packet = configurações da requisição, client = dados do cliente que publicou (requisição http)
aedes.on("publish", async (packet, client) => {
  if (packet.topic === "iot/esp32") {
    try {
      const payload = JSON.parse(packet.payload.toString());
      //exemplo de payload recebido após a configuração acima:  {sensor: "temperatura", valor: 25.5}
      const { sensor, valor } = payload;

      // inserir no mysql
      pool.query(
        `INSERT INTO sensores (sensor, valor) VALUES (?,?)`,
        [sensor, valor],
        (err, results) => {
          if (err) console.error("Erro ao inserir no mysql:", err);
          else console.log("dados inseridos", results);
        }
      );
    } catch (error) {
      console.error("Erro ao processar mensagem: ", error);
    }
  }
});
