/* Recebe e identifica erros e devolve as respostas adequadas ao cliente da API. centraliza o tratamento dos erros da aplicação, identificando erros personalizados (AppError) e retornando as respostas HTTP correspondentes. Também trata erros inesperados, retornando status 500. */


import type { Request, Response, NextFunction } from 'express';
import { AppError } from "../utils/app-error";

export function errorMiddleware(
    error: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
): void {
    void _next; //usado Apenas para remover o erro por não utilizar o _next, ele availa a expressão void e descarta o resultado, não possui influencia no projeto pois chamamos o método next() e não a propriedade _next */.

    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            message: error.message,
            ...error.details
        });

        return;
    }

    console.error(error);

    res.status(500).json({
        message: 'Erro interno do servidor'
    });
}