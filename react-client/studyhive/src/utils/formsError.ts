export const getErrorMessage = (errors?: unknown[]) =>
  errors?.[0] && typeof errors[0] === "object"
    ? (errors[0] as any).message
    : String(errors?.[0] || "")