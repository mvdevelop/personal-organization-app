import { renderHook } from '@testing-library/react-hooks';
import { useAuth } from '../../hooks/useAuth';
import { AuthContext, AuthContextType } from '../context/AuthContextValue';
import { useAppDispatch } from '../hooks/redux';
import { useNavigate } from 'react-router-dom';

// Mock the context and related hooks
jest.mock('../context/AuthContextValue', () => ({
  AuthContext: {
    Provider: ({ children }: any) => children,
    AuthContextType: jest.fn(),
  },
  useAuth: jest.fn(),
  useAuthContext: jest.fn(),
});

describe('useAuth', () => {
  const mockDispatch = jest.fn();
  const mockNavigate = jest.fn();
  const mockSignIn = jest.fn();
  const mockSignUp = jest.fn();
  const mockSignOut = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock useAppDispatch
    (useAppDispatch as jest.Mock).mockReturnValue(mockDispatch);

    // Mock useNavigate
    (useNavigate as jest.Mock).mockReturnValue(mockNavigate);

    // Mock useAuth
    (useAuth as jest.Mock).mockReturnValue({
      user: null,
      isSignedIn: false,
      isLoaded: true,
      signIn: mockSignIn,
      signUp: mockSignUp,
      signOut: mockSignOut,
    } as AuthContextType);
  });

  it('signs in user when credentials are valid', async () => {
    // Mock API response
    const mockUser = { id: '1', email: 'test@example.com', name: 'Test User' };
    mockSignIn.mockResolvedValueOnce({ user: mockUser, token: 'token123' });

    const { result } = renderHook(() => useAuth());

    await result.current.signIn('test@example.com', 'password123');

    expect(mockSignIn).toHaveBeenCalledWith('test@example.com', 'password123');
    expect(mockDispatch).toHaveBeenCalledWith(expect.any(Object));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('signs up user when credentials are valid', async () => {
    const mockUser = { id: '2', email: 'signup@example.com', name: 'Sign Up User' };
    mockSignUp.mockResolvedValueOnce({ user: mockUser, token: 'token456' });

    const { result } = renderHook(() => useAuth());

    await result.current.signUp('John', 'signup@example.com', 'password456');

    expect(mockSignUp).toHaveBeenCalledWith('John', 'signup@example.com', 'password456');
    expect(mockDispatch).toHaveBeenCalledWith(expect.any(Object));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('signs out user when called', async () => {
    const mockUser = { id: '1', email: 'test@example.com', name: 'Test User' };
    mockSignIn.mockResolvedValueOnce({ user: mockUser, token: 'token123' });

    const { result } = renderHook(() => useAuth());
    await result.current.signIn('test@example.com', 'password');
    await result.current.signOut();

    expect(mockSignOut).toHaveBeenCalled();
    expect(mockDispatch).toHaveBeenCalledWith(expect.any(Object));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('returns null if not in AuthProvider', () => {
    // Mock context as null
    (useAuth as jest.Mock).mockReturnValue(null);

    const { result } = renderHook(() => useAuth);
    expect(() => result.current).toThrow('useAuth must be used within an AuthProvider');
  });
});