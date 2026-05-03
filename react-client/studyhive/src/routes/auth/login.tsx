import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'

import { formOptions, useForm } from "@tanstack/react-form"
import { useState, type JSX } from "react"
import { toast } from "sonner"
import z from "zod"

import { Lock, Eye, EyeOff, Mail } from "lucide-react"
import { getErrorMessage } from '../../utils/formsError'
import { useMutation } from '@tanstack/react-query'
import { authService } from '../../utils/authservice'

export const Route = createFileRoute('/auth/login')({
  component: LoginForm,
})

const loginSchema = z.object({
    email: z.email({message: "Invalid email address"}),
    password: z.string().min(6, {message: "Password must be at least 6 characters long"})
})

type LoginFType = z.infer<typeof loginSchema>

const defaultUser: LoginFType = {
  email: "",
  password: "",
}

const formOpts = formOptions({
  defaultValues: defaultUser,
})

const buttonClass = "mt-4 w-full bg-sky-500 hover:bg-sky-600 disabled:opacity-70 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition duration-300 flex justify-center items-center"

const inputClass =
  "text-sm w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"

const iconClass =
  "absolute insset-y-0 left-3 size-5 text-gray-400 top-1/2 -translate-y-1/2"

function LoginForm () : JSX.Element {
       const [showPassword, setShowPassword] = useState(false)

       const navigate = useNavigate({from: '/auth/login'})

       const { mutate }= useMutation({
        mutationFn: authService.login,
        onSuccess: (data) => {
            console.log(data)
            toast.success("Logged in successfully 🎉")
            // Handle successful login (e.g., redirect, update auth state)
            navigate({to: "/auth/register"});
        },
        onError: (error) => {
            const msg = (error as any)?.response?.data?.message || "Login failed"
            toast.error(msg)
        },
    })

    //const onSubmit = (data: LoginFType) => mutate(data);

        const form = useForm({
    ...formOpts,
    validators: {
      onChange: loginSchema,
    },
    onSubmit: async ({ value }) => {
      console.log(value)

      mutate(value);

      // ✅ reset form after success
      //form.reset()
    },
    onSubmitInvalid: () => {
      const el = document.querySelector(
        '[aria-invalid="true"]'
      ) as HTMLInputElement
      el?.focus()
      toast.error("Please fix the errors in the form")
    },
  })


    return <>

        <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          void form.handleSubmit()
        }}
        className="space-y-5"
      >

        <h2 className="text-2xl font-bold text-dark mb-2">Sign In to Your Account</h2>
        <p className="text-gray-500 text-sm mb-8">Enter your credentials to continue</p>

        {/* Email */}
        <form.Field
          name="email"
          children={(field) => (
            <div>
              <label className="block text-left text-sm text-gray-700 mb-2">
                Email
              </label>

              <div className="relative mb-2">
                <Mail className={iconClass} />
                <input
                  type="email"
                  className={inputClass}
                  placeholder="you@example.com"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) =>
                    field.handleChange(e.target.value)
                  }
                />
              </div>

              {!field.state.meta.isValid &&
                field.state.meta.isTouched && (
                  <p className="text-red-500 text-xs mt-1">
                    {getErrorMessage(field.state.meta.errors)}
                  </p>
                )}
            </div>
          )}
        />

        {/* Password */}
        <form.Field
          name="password"
          children={(field) => (
            <div>
              <label className="block text-left text-sm text-gray-700 mb-2">
                Password
              </label>

              <div className="relative mb-2">
                <Lock className={iconClass} />

                <input
                  type={showPassword ? "text" : "password"}
                  className={inputClass}
                  placeholder="••••••••"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) =>
                    field.handleChange(e.target.value)
                  }
                />

                {/* 👁 Toggle button */}
                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {!field.state.meta.isValid &&
                field.state.meta.isTouched && (
                  <p className="text-red-500 text-xs mt-4">
                    {getErrorMessage(field.state.meta.errors)}
                  </p>
                )}
            </div>
          )}
        /> 

         {/* Submit */}
        <form.Subscribe
          selector={(state) => [
            state.canSubmit,
            state.isSubmitting,
          ]}
          children={([canSubmit, isSubmitting]) => (
            <button
              type="submit"
              disabled={!canSubmit}
              className={buttonClass}
            >
              {isSubmitting ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                "Sign In"
              )}
            </button>
          )}
        />

        </form>
        <div className="text-center text-sm mt-4">
            <span className="text-purple-600">Don't have an account? </span>
            <Link to="/auth/register" className="text-primary font-medium cursor-pointer hover:underline">
              Sign Up
            </Link>
          </div>
          <div> 
            <Link to="/auth/forget-password" className="text-primary font-medium cursor-pointer hover:underline">
              Forget Password
            </Link>
          </div>
        </>
}




