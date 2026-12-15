import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { setActivePinia, createPinia } from 'pinia';
import axios from 'axios';

const mockPost = jest.fn();
const mockGet = jest.fn();

jest.unstable_mockModule('@/services/api', () => ({
  api: {
    post: mockPost,
    get: mockGet,
  },
}));

const storageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] ?? null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: storageMock,
  configurable: true,
});

const { useAuthStore } = await import('../../src/stores/auth.store.js');

describe('useAuthStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    storageMock.clear();
    setActivePinia(createPinia());
  });

  it('deve realizar login, salvar token/usuário e redirecionar perfil corretamente', async () => {
    mockPost.mockResolvedValueOnce({
      data: {
        access_token: 'jwt-token-123',
        user: {
          id_usuario: 7,
          nome: 'Ana Artesã',
          email: 'ana@artesao.com',
          tipo_usuario: 'ARTESAO',
        },
      },
    });

    const store = useAuthStore();
    await store.login('  ana@artesao.com  ', '123456');

    expect(mockPost).toHaveBeenCalledWith('/auth/login', {
      email: 'ana@artesao.com',
      senha: '123456',
    });
    expect(store.token).toBe('jwt-token-123');
    expect(store.user).toEqual({
      id: '7',
      nome: 'Ana Artesã',
      email: 'ana@artesao.com',
      tipo: 'ARTESAO',
    });
    expect(storageMock.setItem).toHaveBeenCalledWith('token', 'jwt-token-123');
  });

  it('deve lançar erro amigável quando login falhar no Axios', async () => {
    const axiosError = {
      isAxiosError: true,
      response: { data: { message: 'Credenciais inválidas' } },
    };
    jest.spyOn(axios, 'isAxiosError').mockReturnValue(true);
    mockPost.mockRejectedValueOnce(axiosError);

    const store = useAuthStore();

    await expect(store.login('x@teste.com', 'errada')).rejects.toThrow(
      'Credenciais inválidas',
    );
  });

  it('deve limpar estado e localStorage ao executar logout', () => {
    storageMock.setItem('token', 'abc');
    storageMock.setItem('user', JSON.stringify({ id: '1' }));

    const store = useAuthStore();
    store.token = 'abc';
    store.user = {
      id: '1',
      nome: 'Teste',
      email: 't@teste.com',
      tipo: 'CLIENTE',
    };

    store.logout();

    expect(store.token).toBe('');
    expect(store.user).toBeNull();
    expect(storageMock.removeItem).toHaveBeenCalledWith('token');
    expect(storageMock.removeItem).toHaveBeenCalledWith('user');
  });
});
