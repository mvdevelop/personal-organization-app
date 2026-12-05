import { renderHook, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { ReactNode } from 'react';
import { AuthProvider } from '../../context/AuthContext';
import { useAuth } from '../../hooks/useAuth';
import type { User } from '../../context/authTypes';
import { setAuthToken } from '../../services/api';

// Mock do cliente de API — o teste foca no comportamento do contexto, não na rede
const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}));

vi.mock('../../services/api', () => ({
  api: { get: getMock, post: postMock },
  setAuthToken: vi.fn(),
}));

const DEV_USER: User = {
  id: 'dev-user-id',
  name: 'Usuário Dev',
  email: 'dev@orgapp.local',
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

describe('AuthProvider — dev quick-access session (signInWithSession)', () => {
  beforeEach(() => {
    // Restore de sessão falha: nenhum usuário autenticado ainda
    getMock.mockRejectedValue(new Error('401'));
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('aplica a sessão dev imediatamente via signInWithSession', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    // Estado inicial: não assinado, aguardando restore
    expect(result.current.isSignedIn).toBe(false);
    expect(result.current.isLoaded).toBe(false);

    // Aguarda o restore (que falhou) concluir
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.user).toBeNull();

    // Aplica a sessão dev — o mesmo fluxo que Login.tsx executa após /api/dev/login
    act(() => {
      result.current.signInWithSession(DEV_USER, 'dev-jwt-token');
    });

    expect(result.current.isSignedIn).toBe(true);
    expect(result.current.user).toEqual(DEV_USER);
    // O token é armazenado para as chamadas de API subsequentes
    expect(setAuthToken).toHaveBeenCalledWith('dev-jwt-token');
  });

  it('signOut limpa a sessão aplicada via signInWithSession', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    act(() => {
      result.current.signInWithSession(DEV_USER, 'dev-jwt-token');
    });
    expect(result.current.isSignedIn).toBe(true);

    postMock.mockResolvedValue({ message: 'Logout realizado com sucesso' });
    await act(async () => {
      await result.current.signOut();
    });

    expect(result.current.isSignedIn).toBe(false);
    expect(result.current.user).toBeNull();
    expect(setAuthToken).toHaveBeenLastCalledWith(null);
  });
});
