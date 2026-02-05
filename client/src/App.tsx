import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Chat from "./pages/Chat";
import Principles from "./pages/Principles";
import Autonomy from "./pages/Autonomy";
import Monitor from "./pages/Monitor";
import InstagramConnect from "./pages/InstagramConnect";
import DesktopControl from "./pages/DesktopControl";
import DesktopSetup from "./pages/DesktopSetup";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/chat" component={Chat} />
      <Route path="/autonomy" component={Autonomy} />
      <Route path="/monitor" component={Monitor} />
      <Route path="/instagram-connect" component={InstagramConnect} />
      <Route path="/desktop-control" component={DesktopControl} />
      <Route path="/desktop-setup" component={DesktopSetup} />
      <Route path="/principles" component={Principles} />
      <Route path="/about" component={Principles} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
