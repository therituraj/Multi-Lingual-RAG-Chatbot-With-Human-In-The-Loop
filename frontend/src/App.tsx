import { BrowserRouter,Route,Routes } from "react-router-dom"
import Login from "./pages/Login/Login"
import Home from "./pages/Home/Home"
import AppLayout from "./Components/layout/AppLayout"
import Dashboard from "./pages/Dashboard/Dashboard"
function App() {

  return (
    <>
    <BrowserRouter>
      <Routes>
        <Route path="/" index element={<Home />} />
        <Route path="/login" element={<Login />} />
      </Routes>
      <Routes>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
        <Route path="*" element={<Home />} />
      </Routes>

    </BrowserRouter>
    </>
  )
}

export default App
