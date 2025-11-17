import { BrowserRouter,Route,Routes } from "react-router-dom"
import Home from "./pages/Home/Home"
import AppLayout from "./Components/layout/AppLayout"
import Dashboard from "./pages/Dashboard/Dashboard"
import Signup from "./pages/Signup/Signup"
import Signin from "./pages/Signin/Signin"
import ForgotPassword from "./pages/Forgot-Password/Forgot-Password"
function App() {

  return (
    <>
    <BrowserRouter>
      <Routes>
        <Route path="/" index element={<Home />} />
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Routes>
      <Routes>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
      </Routes>

    </BrowserRouter>
    </>
  )
}

export default App
