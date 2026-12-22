import { useForm } from "react-hook-form";
import Button from "../../ui/Button";
import Form from "../../ui/Form";
import FormRow from "../../ui/FormRow";
import Input from "../../ui/Input";
import useSignUp from "./useSignUp";
import SpinnerMini from "../../ui/SpinnerMini";

// Email regex: /\S+@\S+\.\S+/

function SignupForm() {
  const {
    register,
    getValues,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm();

  const { signup, isSigningUp } = useSignUp();

  function onSubmit({ fullName, email, password }) {
    signup(
      { fullName, email, password },
      {
        onSettled: () => {
          reset();
        },
      },
    );
  }
  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <FormRow label="Full name" error={errors?.fullName?.message}>
        <Input
          type="text"
          disabled={isSigningUp}
          id="fullName"
          {...register("fullName", {
            required: "Full vame is required",
            minLength: { value: 2, message: "Min length is 2" },
          })}
        />
      </FormRow>

      <FormRow label="Email address" error={errors?.email?.message}>
        <Input
          type="email"
          disabled={isSigningUp}
          id="email"
          {...register("email", {
            required: "Email is required",
            pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid email" },
          })}
        />
      </FormRow>

      <FormRow
        label="Password (min 8 characters)"
        error={errors?.password?.message}
      >
        <Input
          type="password"
          disabled={isSigningUp}
          id="password"
          {...register("password", {
            required: "Password is required",
            minLength: { value: 8, message: "Min length is 8" },
          })}
        />
      </FormRow>

      <FormRow
        label="Repeat password"
        error={errors?.["confirm-password"]?.message}
      >
        <Input
          type="password"
          disabled={isSigningUp}
          id="passwordConfirm"
          {...register("confirm-password", {
            required: "Confirm password is required",
            validate: (value) =>
              value === getValues().password || "Passwords doesn't match",
          })}
        />
      </FormRow>

      <FormRow>
        {/* type is an HTML attribute! */}
        <Button
          variation="secondary"
          disabled={isSigningUp}
          type="reset"
          onClick={reset}
        >
          Cancel
        </Button>
        {<Button>{isSigningUp ? <SpinnerMini /> : "Create new user"}</Button>}
      </FormRow>
    </Form>
  );
}

export default SignupForm;
