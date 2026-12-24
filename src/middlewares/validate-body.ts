import type { NextFunction, Request, Response } from "express";
import type {z} from "zod"

// fabrica de middleware: recebe um schema Zod e devolve um middleware (req, res, next)
export function validateBody(schema: z.ZodType) {
    return (req: Request, res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req.body); // valida req.body contra o schema informado

        if (!result.success) {
            res.status(400).json({
            error: "Dados inválidos.",
            issues: result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            })),
         });
         return;
        }

        // substitui req.body pelos dados já validados e normalizados (ex: trim aplicado)
        req.body = result.data;
        // libera a requisição para seguir até a rota
        next();
    }
}