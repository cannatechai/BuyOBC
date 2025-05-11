import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

type UserType = "consumer" | "supplier";

interface AuthContextType {
  isLoggedIn: boolean;
  userType: UserType;
  user: any;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  switchUserType: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState<UserType>("consumer");
  const [user, setUser] = useState(null);
  const { toast } = useToast();

  // For demo purposes, prefill user data
  useEffect(() => {
    if (userType === "consumer") {
      setUser({
        id: 1,
        name: "John Doe",
        email: "johndoe@example.com", 
        location: "Berkeley, CA",
        loyaltyPoints: 1250
      });
    } else {
      setUser({
        id: 1,
        name: "Admin User",
        email: "admin@greenwave.com",
        businessName: "GreenLeaf Distributors"
      });
    }
    setIsLoggedIn(true);
  }, [userType]);

  const login = async (email: string, password: string) => {
    try {
      const response = await apiRequest("POST", "/api/auth/login", { email, password });
      const data = await response.json();
      setUser(data.user);
      setIsLoggedIn(true);
      setUserType(data.user.type);
      toast({
        title: "Login Successful",
        description: "Welcome back!",
      });
    } catch (error) {
      toast({
        title: "Login Failed",
        description: error instanceof Error ? error.message : "An error occurred during login",
        variant: "destructive",
      });
      throw error;
    }
  };

  const logout = () => {
    apiRequest("POST", "/api/auth/logout")
      .then(() => {
        setUser(null);
        setIsLoggedIn(false);
        toast({
          title: "Logged Out",
          description: "You have been successfully logged out",
        });
      })
      .catch((error) => {
        toast({
          title: "Logout Failed",
          description: error instanceof Error ? error.message : "An error occurred during logout",
          variant: "destructive",
        });
      });
  };

  const switchUserType = () => {
    setUserType(userType === "consumer" ? "supplier" : "consumer");
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        userType,
        user,
        login,
        logout,
        switchUserType,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
