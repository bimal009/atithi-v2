import { useMutation, useQueryClient } from "@tanstack/react-query"

import {
  changePassword,
  forgotPassword,
  login,
  register,
  resetPassword,
  googleLogin,
  logout,
} from "../api/auth"

export const useLogin = () => useMutation({ mutationFn: login })
export const useRegister = () => useMutation({ mutationFn: register })
export const useGoogleLogin = () => useMutation({ mutationFn: googleLogin })
export const useLogout = () => useMutation({ mutationFn: logout })
export const useForgotPassword = () => useMutation({ mutationFn: forgotPassword })
export const useResetPassword = () => useMutation({ mutationFn: resetPassword })

export function useChangePassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: changePassword,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["sessions"] }),
  })
}
