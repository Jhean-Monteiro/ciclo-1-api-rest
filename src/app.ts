import express from "express"; // importa o framework Express para configurar a aplicação HTTP
import { tasksRouter } from "./routes/tasks.routes.js"; // importa o roteador modular das rotas de tarefas
import { requestLogger } from "./middlewares/request-logger.js";
import {notFoundHandler} from "./middlewares/not-found.js"
import { errorHandler } from "./middlewares/error-handler.js";

export const app = express(); // cria a instância da aplicação Express (sem abrir porta TCP ainda)
app.use(requestLogger); // registra o logger no topo da fila para medir todas as requisições recebidas
app.use(express.json()); // ativa o middleware nativo que converte corpos JSON recebidos em req.body

// rota GET /health para verificar se a API está viva e respondendo
app.get("/health", (_req, res) => { // o underline em _req indica que o parâmetro faz parte da assinatura, mas não é usado aqui
    // envia o status HTTP 200 OK com um corpo JSON (Content-Type definido automaticamente)
    res.status(200).json({
        status: "ok",
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
    }) 
})

// conecta todas as rotas de tasksRouter sob o prefixo "/tasks"
app.use("/tasks", tasksRouter)

// captura qualquer rota inexistente que não foi atendida acima e responde 404 em JSON
app.use(notFoundHandler);

app.use(errorHandler);