import { renderHook, act } from '@testing-library/react-hooks';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useAppDispatch } from '../../hooks/redux';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

// Mock the hooks
jest.mock('../../hooks/redux', () => ({
  useAppDispatch: jest.fn(),
  useAppSelector: jest.fn(),
}));
jest.mock('../../hooks/useAuth', () => ({
  useAuth: jest.fn(),
}));

describe('useKeyboardShortcuts', () => {
  const mockDispatch = jest.fn();
  const mockNavigate = jest.fn();
  const mockSignIn = jest.fn();
  const mockSignUp = jest.fn();

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();

    // Mock useAppDispatch
    (useAppDispatch as jest.Mock).mockReturnValue(mockDispatch);

    // Mock useNavigate
    (useNavigate as jest.Mock).mockReturnValue(mockNavigate);

    // Mock useAuth
    (useAuth as jest.Mock).mockReturnValue({
      signIn: mockSignIn,
      signUp: mockSignUp,
    });
  });

  it('opens new task modal when n + ctrl/cmd is pressed', act(() => {
    // Setup
    const { result } = renderHook(() => useKeyboardShortcuts());

    // Simulate key press
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'n',
        ctrlKey: true,
        code: 'KeyN',
      }));
    });

    // Verify navigation
    expect(mockNavigate).toHaveBeenCalledWith('/tasks?new=1');
  });

  it('opens new note modal when n + ctrl/cmd + shift is pressed', act(() => {
    const { result } = renderHook(() => useKeyboardShortcuts());

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'n',
        ctrlKey: true,
        shiftKey: true,
        code: 'KeyN',
      }));
    });

    expect(mockNavigate).toHaveBeenCalledWith('/notes?new=1');
  });

  it('navigates to tasks when t is pressed', act(() => {
    const { result } = renderHook(() => useKeyboardShortcuts());

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', {
        key: 't',
        ctrlKey: true,
        code: 'KeyT',
      }));
    });

    expect(mockNavigate).toHaveBeenCalledWith('/tasks');
  });

  it('navigates to habits when h is pressed', act(() => {
    const { result } = renderHook(() => useKeyboardShortcuts());

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'h',
        ctrlKey: true,
        code: 'KeyH',
      }));
    });

    expect(mockNavigate).toHaveBeenCalledWith('/habits');
  });

  it('navigates to dashboard when d is pressed', act(() => {
    const { result } = renderHook(() => useKeyboardShortcuts());

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'd',
        ctrlKey: true,
        code: 'KeyD',
      }));
    });

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('does not trigger when component is not loaded', () => {
    const { result } = renderHook(() => useKeyboardShortcuts);
    // Component not loaded yet - no events should be dispatched
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k' }));
    expect(mockDispatch).not.toHaveBeenCalled();
  });
});