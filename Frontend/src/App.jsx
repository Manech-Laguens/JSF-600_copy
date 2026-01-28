import { useState } from "react";
import { Route, Routes, BrowserRouter } from "react-router-dom";
import Home from "./component/home/home";
import ChatPage from "./component/chanel/chanel";
import "./App.css";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chanel" element={<ChatPage />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
