import {app} from "./app.js"; // importa a aplicação Express configurada em src/app.ts

const PORT = Number(process.env.PORT ?? 3000); // lê a porta da variável de ambiente PORT (do .env) ou usa 3000 como padrão

app.listen(PORT, () => {
    console.log(`API rodando em http://localhost:${PORT}`)
}) 