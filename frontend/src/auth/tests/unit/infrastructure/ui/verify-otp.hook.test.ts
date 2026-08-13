import { renderHook, act } from '@testing-library/react';
import { useVerifyOTPForm } from '../../../../infrastructure/ui/verify-otp/verify-otp.hook';

describe('The VerifyOTP Form', () => {
  it('starts with empty code and no success', () => {
    const { result } = renderHook(() => useVerifyOTPForm());

    expect(result.current.code).toBe('');
    expect(result.current.success).toBe(false);
  });

  it('updates code when setCode is called', () => {
    const { result } = renderHook(() => useVerifyOTPForm());

    act(() => {
      result.current.setCode('123456');
    });

    expect(result.current.code).toBe('123456');
  });

  it('marks success', () => {
    const { result } = renderHook(() => useVerifyOTPForm());

    act(() => {
      result.current.markSuccess();
    });

    expect(result.current.success).toBe(true);
  });
});
