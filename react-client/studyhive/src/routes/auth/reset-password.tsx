import { formOptions, useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute,  useNavigate } from '@tanstack/react-router'
import z from 'zod'
import { authService } from '../../utils/authservice'
import { toast } from 'sonner'
import React from 'react'
import { getErrorMessage } from '../../utils/formsError'
import { PanelLeftClose } from 'lucide-react' 


export const Route = createFileRoute('/auth/reset-password')({
  component: VerifyEmailComponent,
})

const resetPasswordSchema = z.object({
  newPassword: z.string().min(8, "Password must be at least 8 characters long"),
  otp: z.string().length(6, "OTP must be 6 characters long"),

})

type VerifyEmailType = z.infer<typeof resetPasswordSchema>

const defaultUser: VerifyEmailType = {
  otp: "",
  newPassword: ""
}

const formOpts = formOptions({
  defaultValues: defaultUser,
})

const buttonClass = "mt-4 w-full bg-sky-500 hover:bg-sky-600 disabled:opacity-70 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition duration-300 flex justify-center items-center"

const inputClass =
  "text-sm w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"

const iconClass =
  "absolute inset-y-0 left-3 size-5 text-gray-400 top-1/2 -translate-y-1/2"

function VerifyEmailComponent() {

 const navigate = useNavigate()

  
  const { mutate }= useMutation({
        mutationFn: authService.resetPassword,
        onSuccess: (data) => {
            console.log(data.data)
            toast.success("Password reset successfully!")
            navigate({to: "/auth/login"});
        },
        onError: (error) => {
            const msg = (error as any)?.response?.data?.message || "Verification failed"
            toast.error(msg + ", please try again.", {duration: 5000})
        },
    })

    const onSubmit = (data: VerifyEmailType) => mutate(data);


  const form = useForm({
    ...formOpts,
    validators: {
      onChange: resetPasswordSchema,
    },
    onSubmit: async ({ value }) => {
      console.log(value)
      onSubmit(value)
      form.reset()
     
    },
    onSubmitInvalid: () => {
      const el = document.querySelector(
        '[aria-invalid="true"]'
      ) as HTMLInputElement
      el?.focus()
      toast.error("Please fix the errors in the form")
    },
  })  

  return <React.Fragment>
    <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          void form.handleSubmit()
        }}
        className="space-y-5"
      >
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-blue-500 mb-2">
            Reset Password
          </h2>
          <p className="text-gray-500 text-sm mb-8">
            Enter the OTP and your new password
          </p>
        </div>

        {/* OTP */}
        <form.Field
          name="otp"
          children={(field) => (
            <div>
              <label htmlFor="otp" className="block text-left text-sm text-gray-700 mb-2">
                OTP
              </label>

              <div className="relative mb-2">
                <PanelLeftClose className={iconClass} />
                <input
                  className={inputClass}
                  placeholder="••••••"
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

        {/* New Password */}
        <form.Field
          name="newPassword"
          children={(field) => (
            <div>
              <label htmlFor="newPassword" className="block text-left text-sm text-gray-700 mb-2">
                New Password
              </label>

              <div className="relative mb-2">
                <PanelLeftClose className={iconClass} />
                <input
                  className={inputClass}
                  placeholder="••••••••"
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
                "Reset Password"
              )}
            </button>
          )}
        />

        

      </form>  
  </React.Fragment>
}
