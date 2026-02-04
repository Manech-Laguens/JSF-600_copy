import { useState } from "react";
import { SocketProvider } from "./context/socketContext";
import { Route, Routes, BrowserRouter } from "react-router-dom";
import Home from "./pages/Home";
import "./App.css";
import RegisterLogin from "./pages/RegLog";

function App() {
  return (
    <>
      <SocketProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register&login" element={<RegisterLogin />} />

            {/* <Route path="/chat" element={<ChatPage />} /> */}
          </Routes>
        </BrowserRouter>
      </SocketProvider>
    </>
  );
}

export default App;
