import { formOptions, useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import z from 'zod'
import { authService } from '../../utils/authservice'
import { toast } from 'sonner'
import React from 'react'
import { getErrorMessage } from '../../utils/formsError'
import { ArrowDownToLineIcon } from 'lucide-react' 
import { userAuthStore } from '../../store/auth.store'


export const Route = createFileRoute('/auth/verify-email')({
  component: VerifyEmailComponent,
})

const verifyEmailSchema = z.object({
  otp: z.string().min(6, "OTP must be exactly 6 characters"),

})

type VerifyEmailType = z.infer<typeof verifyEmailSchema>

const defaultUser: VerifyEmailType = {
  otp: "",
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

 const navigate = useNavigate({from: '/auth/verify-email'})
 const userId = userAuthStore((s) => s.pendingVerification?.userId)
 console.log("Pending verification userId:", userId)
  
  const { mutate }= useMutation({
        mutationFn: authService.verifyEmail,
        onSuccess: (data) => {
            console.log(data)
            toast.success("Email verified! You can now sign in!")
            navigate({to: "/auth/login"});
        },
        onError: (error) => {
            const msg = (error as any)?.response?.data?.message || "Verification failed"
            console.error("Email verification error:", error)
            toast.error(msg + ", please try again.", {duration: 5000})
        },
    })

    //const onSubmit = (data: VerifyEmailType) => mutate(data);

    const { mutate: resendOtp } = useMutation({
            mutationFn: authService.resendEmailVerification,
            onSuccess: (data) => {
                console.log(data)
                toast.success("OTP resent successfully!, Check your email.")
            },
            onError: (error) => {
                const msg = (error as any)?.response?.data?.message || "Failed to resend OTP"
                toast.error(msg + ", please try again.", {duration: 5000})
            },
        })
    
        const onResend = (data: { id: string }) => resendOtp(data);

  const form = useForm({
    ...formOpts,
    validators: {
      onChange: verifyEmailSchema,
    },
    onSubmit: async ({ value }) => {
      console.log(value)
      mutate(value)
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
            Verify Your Email
          </h2>
          <p className="text-gray-500 text-sm mb-8">
            With STUDY-HIVE
          </p>
        </div>

        {/* Username */}
        <form.Field
          name="otp"
          children={(field) => (
            <div>
              <label htmlFor="otp" className="block text-left text-sm text-gray-700 mb-2">
                OTP
              </label>

              <div className="relative mb-2">
                <ArrowDownToLineIcon className={iconClass} />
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
                "Verify Email"
              )}
            </button>
          )}
        />

        {/* Resend OTP */}
        <div className="text-center mt-4">
          <button
            type="button"
            onClick={() => onResend({ id: userId! })}
            className="text-sm text-blue-500 hover:underline"
          >
            Resend OTP
          </button>
        </div>

      </form>  
  </React.Fragment>
}
