/* define e organiza os erros. faz a padronização das mensagens de erro, códigos HTTP (400, 404, 409, etc.) e informações adicionais (details) lançadas pelos Services. */

export class AppError extends Error {
    constructor(
        public statusCode: number,
        message: string,
        public details?: Record<string, unknown>
    ) {
        super(message);
        this.name = 'AppError';
    }
}