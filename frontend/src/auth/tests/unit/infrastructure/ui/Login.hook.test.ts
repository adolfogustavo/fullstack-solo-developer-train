import { renderHook, act } from '@testing-library/react';
import { useLoginForm } from '../../../../infrastructure/ui/login/login.hook';

describe('The Login Form', () => {
  it('initializes with empty email and no OTP sent', () => {
    const { result } = renderHook(() => useLoginForm());

    expect(result.current.email).toBe('');
    expect(result.current.otpSent).toBe(false);
  });

  it('accepts user email input', () => {
    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.setEmail('test@example.com');
    });

    expect(result.current.email).toBe('test@example.com');
  });

  it('marks OTP as sent', () => {
    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.markOTPSent();
    });

    expect(result.current.otpSent).toBe(true);
  });
});
