import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import ProtectedLayout from "./component/ProtectedLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateForm from "./pages/CreateForm";
import FormDetail from "./pages/FormDetail";
import FormSubmit from "./pages/FormSubmit";
import Forbidden from "./pages/Forbidden";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/forms/create" element={<CreateForm />} />
          <Route path="/forms/:slug" element={<FormDetail />} />
          <Route path="/forms/:slug/submit" element={<FormSubmit />} />
          <Route path="/forbidden" element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
