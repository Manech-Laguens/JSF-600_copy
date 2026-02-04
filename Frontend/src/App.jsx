import { useState } from "react";
import { SocketProvider } from "./context/socketContext";
import { Route, Routes, BrowserRouter } from "react-router-dom";
import Home from "./component/home/home";
//import ChatPage from "./component/chanel/chanel";
import ChatPage from "./component/chanel/Chatpage";

import "./App.css";

function App() {
  return (
    <>
      <SocketProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chat" element={<ChatPage />} />
          </Routes>
        </BrowserRouter>
      </SocketProvider>
    </>
  );
}

export default App;
