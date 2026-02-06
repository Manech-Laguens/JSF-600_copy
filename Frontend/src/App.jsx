import { useState } from "react";
import { SocketProvider } from "./context/socketContext";
import { Route, Routes, BrowserRouter } from "react-router-dom";
import Register from "./component/register/reglog";
// import Home from "./component/home/home";
//import ChatPage from "./component/chanel/chanel";
import ChatPage from "./component/chanel/Chatpage";
import ProtectedRoute from "./component/guard/ProtectedRoute";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Route normale */}
        <Route path="/" element={<Register />} />

        {/* Route enveloppée : Le Provider entoure seulement ChatPage */}
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <SocketProvider>
                <ChatPage />
              </SocketProvider>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
