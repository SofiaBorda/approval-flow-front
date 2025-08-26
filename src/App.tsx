import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Register from "./pages/Register";
import RequestDetail from "./pages/RequestDetail";
import CreateRequest from "./pages/CreateRequest";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/register" element={<Register />} />
        <Route path="/request/:id" element={<RequestDetail />} />
        <Route path="/create-request" element={<CreateRequest />} />
      </Routes>
    </BrowserRouter>
  );
}
