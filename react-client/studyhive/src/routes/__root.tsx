import { createRootRoute, Outlet } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from "sonner"

const queryClient = new QueryClient()

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: () => <div>404 Not Found</div>,
});


function RootComponent() {
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    <Toaster richColors position="top-right" />
    </QueryClientProvider>
  )
}
