import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import ChatPage from "@/pages/chat";
import MarketplacePage from "@/pages/marketplace";
import FederatedDemo from "@/pages/federated-demo";
import UploadModelPage from "@/pages/upload-model";
import ContributeTrainingPage from "@/pages/contribute-training";

function Router() {
  return (
    <Switch>
      <Route path="/" component={MarketplacePage} />
      <Route path="/chat" component={ChatPage} />
      <Route path="/federated" component={FederatedDemo} />
      <Route path="/upload-model" component={UploadModelPage} />
      <Route path="/contribute" component={ContributeTrainingPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
