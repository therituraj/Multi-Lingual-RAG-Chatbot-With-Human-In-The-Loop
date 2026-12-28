import { useState,useEffect } from "react"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import Home from "./pages/Home/Home"
import AppLayout from "./Components/layout/AppLayout"
import Dashboard from "./pages/Dashboard/Dashboard"
import Signup from "./pages/Signup/Signup"
import Signin from "./pages/Signin/Signin"
import ForgotPassword from "./pages/Forgot-Password/Forgot-Password"
import { WorkspaceSettings } from "./pages/Workspaces/WorkspaceSettings"
import ChatbotSettings from "./pages/ChatbotSetting/ChatbotSetting"
import { Profile } from "./pages/Profile/Profile"
import { ChangePassword } from "./pages/Profile/ChangePassword"
import { LoginActivity } from "./pages/Profile/LoginActivity"
import { Integration } from "./pages/Integration/Integration"
import { Channels } from "./pages/Integration/Channels"
import { APIKeys } from "./pages/Integration/APIKeys"
import { KnowledgeBase } from "./pages/Knowledge-Base/Knowledge-Base"
import { Documents } from "./pages/Knowledge-Base/Documents"
import { MembersAndRoles } from "./pages/Workspaces/MembersAndRoles"
import { ConsoleLogs } from "./pages/ConsoleLogs/ConsoleLogs"
import { Inbox } from "./pages/Admin/Inbox"
import { RepeatedQuestions } from "./pages/Admin/RepeatedQuestions"

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTheme } from "./context/ThemeContext"
import FlowBuilder from "./pages/Workspaces/FlowBuilder"
import FAQS from "./pages/Knowledge-Base/Faqs"
import WebsiteScraper from "./pages/Knowledge-Base/Website"

function App() {
    const { theme } = useTheme();
  return (
    <>
      <ToastContainer theme={theme} position="bottom-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />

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

            <Route path="/admin/inbox" element={<Inbox />} />
            <Route path="/admin/questions" element={<RepeatedQuestions />} />

            <Route path="/workspaces" element={<WorkspaceSettings />} />
            <Route path="/flows" element={<FlowBuilder />} />
            <Route path="/roles" element={<MembersAndRoles />} />

            <Route path="/ui" element={<ChatbotSettings />} />

            <Route path="/knowledge-base" element={<KnowledgeBase />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/faqs" element={<FAQS />} />
            <Route path="/website" element={<WebsiteScraper />} />

            <Route path="/profile" element={<Profile />} />
            <Route path="/login-activity" element={<LoginActivity />} />
            <Route path="/change-password" element={<ChangePassword />} />

            <Route path="/integration" element={<Integration />} />
            <Route path="/channels" element={<Channels />} />
            <Route path="/api-key" element={<APIKeys />} />

            <Route path="/logs" element={<ConsoleLogs />} />

          </Route>
        </Routes>

      </BrowserRouter>
    </>
  )
}

export default App
