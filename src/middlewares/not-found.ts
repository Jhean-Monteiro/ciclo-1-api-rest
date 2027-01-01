import type {
    Request,
    Response
} from "express";

// middleware final: só executa quando nenhuma rota anterior correspondeu à requisição
export function notFoundHandler(req: Request, res: Response): void {
    // devolve status 404 Not Found em JSON padronizado informando o verbo e o caminho tentados
    res.status(404).json({
        error: `Rota não encontrada ${req.method} ${req.originalUrl}`,
    })
}