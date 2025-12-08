import { create } from "zustand";

interface User {
  id: string;
  full_name: string;
  email: string;
}

interface Workspace {
  id: string;
  name: string;
  avatar: string;
  user_id: string;
}

interface AuthState {
  user: User | null;
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  accessToken: string | null;
  setUser: (user: User | null) => void;
  setWorkspaces: (workspaces: Workspace[]) => void;
  setCurrentWorkspace: (workspace: Workspace | null) => void;
  setAccessToken: (token: string | null) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  workspaces: [],
  currentWorkspace: null,
  accessToken: typeof window !== 'undefined' ? localStorage.getItem("accessToken") : null,

  setUser: (user: User | null) => set({ user }),
  
  setWorkspaces: (workspaces: Workspace[]) => {
    set({ workspaces });
    
    // Auto-select workspace from localStorage or first workspace
    const storedWorkspaceId = typeof window !== 'undefined' 
      ? localStorage.getItem('selectedWorkspaceId') 
      : null;
    
    let selectedWorkspace = null;
    if (storedWorkspaceId) {
      selectedWorkspace = workspaces.find(w => w.id === storedWorkspaceId) || workspaces[0];
    } else {
      selectedWorkspace = workspaces[0];
    }
    
    if (selectedWorkspace && typeof window !== 'undefined') {
      localStorage.setItem('selectedWorkspaceId', selectedWorkspace.id);
      set({ currentWorkspace: selectedWorkspace });
    }
  },
  
  setCurrentWorkspace: (workspace: Workspace | null) => {
    set({ currentWorkspace: workspace });
    if (workspace && typeof window !== 'undefined') {
      localStorage.setItem('selectedWorkspaceId', workspace.id);
      // Dispatch event for other components to listen
      window.dispatchEvent(new CustomEvent('workspaceChanged', { detail: workspace }));
    }
  },
  
  setAccessToken: (token: string | null) => {
    set({ accessToken: token });
    if (token && typeof window !== 'undefined') {
      localStorage.setItem("accessToken", token);
    } else if (typeof window !== 'undefined') {
      localStorage.removeItem("accessToken");
    }
  },
  
  clearAuth: () => {
    set({ 
      user: null, 
      workspaces: [], 
      currentWorkspace: null, 
      accessToken: null 
    });
    if (typeof window !== 'undefined') {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("selectedWorkspaceId");
    }
  },
}));