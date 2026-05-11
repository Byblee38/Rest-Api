import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter as Router } from "react-router-dom";
import FormifyBackground from "./component/backgroundLayer.tsx";

createRoot(document.getElementById("root")!).render(
  <Router>
    <FormifyBackground>
      <App />
    </FormifyBackground>
  </Router>,
);
