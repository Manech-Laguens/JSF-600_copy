import { useState } from 'react'
import { Route, Routes, BrowserRouter} from "react-router-dom";
import Home from './component/home'

import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <BrowserRouter>
    <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/login" element={<Home/>} />     
    </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
