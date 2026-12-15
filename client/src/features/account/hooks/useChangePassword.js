import { useMutation } from '@tanstack/react-query';
import useAuthStore from '../../../stores/useAuthStore';
import { changePassword } from '../api/accountApi';

export const useChangePassword = () => {
  const setSession = useAuthStore((state) => state.setSession);
  return useMutation({ mutationFn: changePassword, onSuccess: setSession });
};
