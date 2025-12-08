import { SidebarProvider, useSidebar } from "./../../context/SidebarContext";
import { Outlet } from "react-router";
import AppHeader from "./AppHeader";
import Backdrop from "./Backdrop";
import AppSidebar from "./AppSidebar";
import { useEffect, useState } from "react";
import { useAuthStore } from "./../../store/authStore";

interface User{
  have_workspace: boolean;
}

const LayoutContent: React.FC = () => {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const [have_workspace, setHaveWorkspace] = useState<boolean | undefined>(undefined);
  // useEffect(()=>{
  //     const user = useAuthStore((state) => state.user);
    
  //       console.log(user)
  //       // if(!user.have_workspace){
  //       //   setHaveWorkspace(user.have_workspace)
  //       // }
  // },[])

  return (
    <>
    <div className="min-h-screen xl:flex">
      <div>
        <AppSidebar />
        <Backdrop />
      </div>
      <div
        className={`flex-1 transition-all duration-300 ease-in-out ${
          isExpanded || isHovered ? "lg:ml-[290px]" : "lg:ml-[90px]"
        } ${isMobileOpen ? "ml-0" : ""}`}
      >
        <AppHeader />
        <div className="p-4 mx-auto max-w-(--breakpoint-2xl)">
          <Outlet />
        </div>
      </div>
    </div>
    </>
  );
};

const AppLayout: React.FC = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};

export default AppLayout;
