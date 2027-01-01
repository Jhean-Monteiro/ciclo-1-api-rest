import type {
    NextFunction,
    Request,
    Response
} from "express"

import { AppError } from "../errors/app-error.js"

// middleware central de erros (o Express o reconhece por ter exatamente 4 parâmetros)
export function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
): void {
    // 1) se for um erro previsto da aplicação (NotFoundError, ConflictError, AppError)
    if (err instanceof AppError) {
        res.status(err.statusCode).json({error: err.message});
        return;
    }

    // 2) se for JSON malformado rejeitado pelo middleware express.json()
    if (err instanceof SyntaxError && "status" in err && err.status === 400) {
        res.status(400).json({error: "JSON malformado no corpo da requisição."})
        return;
    }

    // 3) qualquer outro erro inesperado: registra no terminal sem vazar detalhes internos ao cliente
    console.error("[ERRO INTERNO]", err);
    res.status(500).json({error: "Erro interno do servidor"})
}