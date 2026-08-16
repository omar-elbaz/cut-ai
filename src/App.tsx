import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppDataProvider } from "./context/AppDataContext";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { ExecutivesList } from "./pages/ExecutivesList";
import { ExecutiveDetail } from "./pages/ExecutiveDetail";
import { AgentsList } from "./pages/AgentsList";
import { AgentDetail } from "./pages/AgentDetail";
import { NotFound } from "./pages/NotFound";

function App() {
  return (
    <AppDataProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/executives" element={<ExecutivesList />} />
            <Route path="/executives/:id" element={<ExecutiveDetail />} />
            <Route path="/agents" element={<AgentsList />} />
            <Route path="/agents/:id" element={<AgentDetail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppDataProvider>
  );
}

export default App;
