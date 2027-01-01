import type {
    NextFunction,
    Request,
    Response
} from "express"; // tipos oficiais do Express para tipar os 3 parâmetros de um middleware



// middleware que registra no terminal o verbo, URL, status HTTP e duração em ms de cada requisição
export function requestLogger(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const startTime = Date.now(); // guarda o instante exato em que a requisição entrou no servidor

    // registra uma função pra rodar no evento "finish" (assim que o Express terminar de enviar a resposta)
    res.on("finish", () => {
        const durationMs = Date.now() - startTime; // calcula a duração

        // mostra resumo da requisição no terminal
        console.log(`[${req.method}] ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms)`);
    })

    // libera a requisição para seguir para o próximo middleware ou rota da fila
    next();
}