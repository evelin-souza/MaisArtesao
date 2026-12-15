import { jest, describe, it, expect, beforeEach } from '@jest/globals';

const mockPost = jest.fn();
const mockGet = jest.fn();

jest.unstable_mockModule('@/services/api', () => ({
  api: {
    post: mockPost,
    get: mockGet,
  },
}));

const { vendaService } = await import('../../src/services/vendas.service.js');

describe('vendaService (frontend)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve listar vendas chamando /vendas/minhas', async () => {
    const pedidos = [{ id_venda: 1, valor_total: '80.00' }];
    mockGet.mockResolvedValueOnce({ data: pedidos });

    const resultado = await vendaService.listar();

    expect(mockGet).toHaveBeenCalledWith('/vendas/minhas');
    expect(resultado).toEqual(pedidos);
  });

  it('deve enviar payload para /vendas/vitrine ao criar venda pela vitrine', async () => {
    const payload = {
      forma_pagamento: 'PIX',
      itens: [{ id_produto: 10, quantidade: 2 }],
    };
    const respostaApi = { mensagem: 'Venda registrada com sucesso.' };
    mockPost.mockResolvedValueOnce({ data: respostaApi });

    const resultado = await vendaService.criarPelaVitrine(payload);

    expect(mockPost).toHaveBeenCalledWith('/vendas/vitrine', payload);
    expect(resultado).toEqual(respostaApi);
  });
});
