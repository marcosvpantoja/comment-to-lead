import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminPage from "./pages/AdminPage.tsx";
import FunnelPage from "./pages/FunnelPage.tsx";

const queryClient = new QueryClient();

const NotFound = () => (
  <main className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background px-6 text-center">
    <h1 className="text-2xl font-semibold text-foreground">Página não encontrada</h1>
    <p className="text-muted-foreground">Verifique o link e tente novamente.</p>
  </main>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AdminPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/f/:slug" element={<FunnelPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
