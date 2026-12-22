import { useMutation } from "@tanstack/react-query";
import { signup as apiSignUp } from "../../services/apiAuth";
import toast from "react-hot-toast";

function useSignUp() {
  const { mutate: signup, isPending: isSigningUp } = useMutation({
    mutationFn: apiSignUp,
    onSuccess: () => {
      toast.success("User successfully signedUp");
    },
    onError: (err) => toast.error(err?.message ?? "Failed to signup this user"),
  });

  return { signup, isSigningUp };
}

export default useSignUp;
