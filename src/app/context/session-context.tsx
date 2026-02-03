"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

// Define context and types
interface SessionContextType {
  isAdmin: boolean;
  username: string | null;
  login: (username: string, sessionId: string) => void;
  logout: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

// Custom hook to use session context
export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
};

// Provider component with proper types for children
interface SessionProviderProps {
  children: ReactNode; // Explicitly typing children prop
}

export const SessionProvider: React.FC<SessionProviderProps> = ({
  children,
}) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    // Check for session on mount (using cookies/localStorage)
    const sessionId = document.cookie.match(/(^|;) ?session_id=([^;]*)(;|$)/);
    if (sessionId) {
      const storedUsername =
        document.cookie.match(/(^|;) ?username=([^;]*)(;|$)/)?.[2] || "Admin";
      setIsAdmin(true);
      setUsername(storedUsername);
    }
  }, []);

  const login = (username: string, sessionId: string) => {
    document.cookie = `session_id=${sessionId}; path=/; SameSite=None; Secure`;
    document.cookie = `username=${username}; path=/; SameSite=None; Secure`;
    setIsAdmin(true);
    setUsername(username);
  };

  const logout = () => {
    document.cookie =
      "session_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie =
      "username=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    setIsAdmin(false);
    setUsername(null);
  };

  return (
    <SessionContext.Provider value={{ isAdmin, username, login, logout }}>
      {children}
    </SessionContext.Provider>
  );
};
