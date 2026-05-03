import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'

import { useState } from "react"
import { toast } from "sonner"
import { Lock, Mail, User, Eye, EyeOff } from "lucide-react"
import { formOptions, useForm } from "@tanstack/react-form"
import { z } from "zod"
import { useMutation } from "@tanstack/react-query"
import { authService } from '../../utils/authservice'
import { getErrorMessage } from '../../utils/formsError'
import { userAuthStore } from '../../store/auth.store'

export const Route = createFileRoute('/auth/register')({
  component: RegisterForm,
})

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

type RegisterType = z.infer<typeof registerSchema>

const defaultUser: RegisterType = {
  username: "",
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

function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false)

  const navigate = useNavigate({ from: '/auth/register' })
  const { setPendingVerification } = userAuthStore();
  

   const { mutate }= useMutation({
        mutationFn: authService.register,
        onSuccess: (data) => {
            toast.success("Account created! You can now verify your email!")
            console.log(data.data)
            
            
            setPendingVerification({userId: data.data.userId, 
              isEmailVerified: data.data.isEmailVerified})
             
           
            navigate({to: '/auth/verify-email'});
            console.log("navigate to verify email")
        },
        onError: (error) => {
            const msg = (error as any)?.response?.data?.message || "Registration failed"
            toast.error(msg)
        },
    })

    // const onSubmit = (data: RegisterType) => mutate(data);

  const form = useForm({
    ...formOpts,
    validators: {
      onChange: registerSchema,
    },
    onSubmit: async ({ value }) => {
      console.log(value)
      mutate(value)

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

 

  return  <> 
   
      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          void form.handleSubmit()
        }}
        className="space-y-5"
      >
        <div className="text-center">
          <h2 className="text-4xl font-bold text-blue-500 mb-2">
            Create Your Account
          </h2>
          <p className="text-gray-500 text-sm mb-8">
            Join STUDY-HIVE
          </p>
        </div>

        {/* Username */}
        <form.Field
          name="username"
          children={(field) => (
            <div>
              <label htmlFor="username" className="block text-left text-sm text-gray-700 mb-2">
                Username
              </label>

              <div className="relative mb-2">
                <User className={iconClass} />
                <input
                  className={inputClass}
                  placeholder="John Doe"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) =>
                    field.handleChange(e.target.value)
                  }
                  aria-invalid={
                    !field.state.meta.isValid &&
                    field.state.meta.isTouched
                  }
                />
              </div>

              {!field.state.meta.isValid &&
                field.state.meta.isTouched && (
                  <p className="text-red-500 text-sm">
                    {getErrorMessage(field.state.meta.errors)}
                  </p>
                )}
            </div>
          )}
        />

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

              <div className="relative">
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

                {!field.state.meta.isValid &&
                field.state.meta.isTouched && (
                  <p className="text-red-500 text-xs mt-4">
                    {getErrorMessage(field.state.meta.errors)}
                  </p>
                )}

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
                "Create Account"
              )}
            </button>
          )}
        />
      </form>

       <div className="text-center text-sm mt-4">
            <span className="text-gray-600">Already have an account? </span>
            <Link to="/auth/login" className="text-primary font-medium cursor-pointer hover:underline">Sign In</Link>
        </div>

    </>    
  
  
}


