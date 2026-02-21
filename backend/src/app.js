import express from "express"; // importando o express novamente.
import cors from 'cors';
import routes from "./routes.js"; // importando as rotas que foram criando na routes.js

// demoninando e criando a classe do arquivo, que seria infatizando o app.js e puxando o server do express (o mesmo que esta la em index.js)
class App {
    constructor() {
        this.server = express(); // importando o servidor junto com o express(server.js)
        this.middlewares();
        this.routes(); // configura as rotas
    }
// um middleware é um código que intercepta e manipula as requisições antes de elas chegarem ao código principal da aplicação ou antes de a resposta ser enviada de volta ao cliente.
    middlewares() {
        this.server.use(cors());
        this.server.use(express.json()); //configura o middle junto com uma resposta json
    }

    routes() {
        this.server.use(routes);   //importa (puxa) as rotas do routes.js

    }
}

export default new App().server;  //permite exporta essa aplicação (app.js) em outra parte do servidor (no server.js ou no routes.js), por estar criando algo que vai ser usado, o NEW vem junto.
