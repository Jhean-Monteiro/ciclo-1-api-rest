import express from "express"; // import o framework express para configurar a aplicação http
import { tasksRouter } from "./routes/tasks.routes.js"; // importa o roteador modular das rotas de tarefas

export const app = express(); // cria a instância da aplicação Express (sem abrir porta TCP ainda)

app.use(express.json()); // ativa o middleware nativo que converte corpos JSON recebidos em req.body

// rota GET /helth para verificar se a API está viva e respondendo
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