import { BrowserRouter,Route,Routes } from "react-router-dom"
import Home from "./pages/Home/Home"
import AppLayout from "./Components/layout/AppLayout"
import Dashboard from "./pages/Dashboard/Dashboard"
import Signup from "./pages/Signup/Signup"
import Signin from "./pages/Signin/Signin"
import ForgotPassword from "./pages/Forgot-Password/Forgot-Password"
import OrganizationSettings from "./pages/Organization/OrganizationSettings"
import ChatbotSettings from "./pages/ChatbotSetting/ChatbotSetting"
import { Profile } from "./pages/Profile/Profile"
import { ChangePassword } from "./pages/Profile/ChangePassword"
import { LoginActivity } from "./pages/Profile/LoginActivity"
import { Integration } from "./pages/Integration/Integration"
import { Channels } from "./pages/Integration/Channels"
import { APIKeys } from "./pages/Integration/APIKeys"
import { KnowledgeBase } from "./pages/Knowledge-Base/Knowledge-Base"
import { Documents } from "./pages/Knowledge-Base/Documents"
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
            <Route path="/org" element={<OrganizationSettings />} />
            <Route path="/ui" element={<ChatbotSettings />} />

            <Route path="/knowledge-base" element={<KnowledgeBase />} />
            <Route path="/documents" element={<Documents />} />

            <Route path="/profile" element={<Profile />} />
            <Route path="/login-activity" element={<LoginActivity />} />
            <Route path="/change-password" element={<ChangePassword />} />

            <Route path="/integration" element={<Integration />} />
            <Route path="/channels" element={<Channels />} />
            <Route path="/api-key" element={<APIKeys />} />

          </Route>
      </Routes>

    </BrowserRouter>
    </>
  )
}

export default App
