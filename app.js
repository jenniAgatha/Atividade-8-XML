

const express = require("express");
const bodyParser = require("body-parser");
const xml2js = require("xml2js");
const js2xmlparser = require("js2xmlparser");

const app = express();
const PORT = 3001;


app.use(bodyParser.text({ type: "application/xml" }));


let clientes = [];
let compras = [];
let clienteIdCounter = 1;
let compraIdCounter = 1;


function xmlToJson(xml) {
  return new Promise((resolve, reject) => {
    xml2js.parseString(xml, { explicitArray: false }, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });
}



app.get("/", (req, res) => {
  const resposta = js2xmlparser.parse("mensagem", {
    texto: "Bem-vindo ao servidor mágico em XML!"
  });

  res.set("Content-Type", "application/xml");
  res.send(resposta);
});


app.post("/clientes", async (req, res) => {
  try {
    const json = await xmlToJson(req.body);

    const nome = json.cliente?.nome;
    const email = json.cliente?.email;

    if (!nome || !email) {
      return res.status(400).send(
        js2xmlparser.parse("erro", { mensagem: "Nome e email são obrigatórios." })
      );
    }

    const novoCliente = {
      id: clienteIdCounter++,
      nome,
      email
    };

    clientes.push(novoCliente);

    res.set("Content-Type", "application/xml");
    res.send(js2xmlparser.parse("cliente", novoCliente));

  } catch (e) {
    res.status(400).send(js2xmlparser.parse("erro", { mensagem: "XML inválido" }));
  }
});


app.get("/clientes", (req, res) => {
  res.set("Content-Type", "application/xml");
  res.send(js2xmlparser.parse("clientes", { cliente: clientes }));
});


app.post("/compras", async (req, res) => {
  try {
    const json = await xmlToJson(req.body);

    const produto = json.compra?.produto;
    const valor = json.compra?.valor;
    const clienteId = parseInt(json.compra?.clienteId);

    if (!produto || !valor || !clienteId) {
      return res.status(400).send(
        js2xmlparser.parse("erro", {
          mensagem: "produto, valor e clienteId são obrigatórios."
        })
      );
    }

    const clienteExiste = clientes.find(c => c.id === clienteId);

    if (!clienteExiste) {
      return res.status(404).send(
        js2xmlparser.parse("erro", { mensagem: "Cliente não encontrado." })
      );
    }

    const novaCompra = {
      id: compraIdCounter++,
      produto,
      valor,
      clienteId
    };

    compras.push(novaCompra);

    res.set("Content-Type", "application/xml");
    res.send(js2xmlparser.parse("compra", novaCompra));

  } catch (e) {
    res.status(400).send(js2xmlparser.parse("erro", { mensagem: "XML inválido" }));
  }
});


app.get("/compras", (req, res) => {
  res.set("Content-Type", "application/xml");
  res.send(js2xmlparser.parse("compras", { compra: compras }));
});


app.listen(PORT, () => {
  console.log(` Servidor rodando em http://localhost:${PORT}`);
});
