export class ErroApi extends Error {
  status: number;   // 0 = sem conexão, 400, 404, 409...
  dados?: unknown;  // corpo extra do erro (ex.: a reserva ativa no 409)

  constructor(status: number, mensagem: string, dados?: unknown) {
    super(mensagem);
    this.status = status;
    this.dados = dados;
  }
}
