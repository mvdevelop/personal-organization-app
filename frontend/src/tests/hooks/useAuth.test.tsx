import { renderHook } from '@testing-library/react-hooks';
import { useAuth } from '../../hooks/useAuth';

describe('useAuth', () => {
  it('throws when used outside of AuthProvider', () => {
    expect(() => renderHook(() => useAuth())).toThrow(
      'useAuth must be used within an AuthProvider'
    );
  });
});
