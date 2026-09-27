import { useState } from "react";


import "./App.css";
import Template from "./pages/Template";
import { LoginPage } from "./pages/LoginPage";
import { BrowserRouter, Routes, Route } from "react-router-dom";
function App() {
  return (
    <>
      <div className="container-fluid g-0">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/admin" element={<Template />} />
          </Routes>
        </BrowserRouter>
      </div>
    </>
  );
}

export default App;
