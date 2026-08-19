import { createContext, useContext, useState, useEffect } from "react";
import api from "@/services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);

  // Initialize token from localStorage on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        setToken(storedToken);
        api.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
        try {
          await fetchUser();
        } catch (error) {
          // fetchUser already handles clearing on 401
          console.error("Session restoration failed:", error);
        }
      } else {
        setLoading(false);
      }
    };
    initializeAuth();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data);
      return res.data;
    } catch (err) {
      if (err.response?.status === 401) {
        // Only clear if explicitly unauthorized
        localStorage.removeItem("token");
        delete api.defaults.headers.common["Authorization"];
        setToken(null);
        setUser(null);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };


  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const t = res.data.token;
    
    if (!t) throw new Error('Invalid login response');

    localStorage.setItem("token", t);
    api.defaults.headers.common["Authorization"] = `Bearer ${t}`;
    setToken(t);
    
    // Fetch user info to complete session
    await fetchUser();
    return res.data;
  };

  const register = async (name, email, password, phone) => {
    const res = await api.post("/auth/register", { name, email, password, phone });
    
    // If backend requires OTP, we don't get a token here yet.
    if (res.data.requiresOtp) {
      return res.data;
    }

    const t = res.data.token;
    if (t) {
      localStorage.setItem("token", t);
      api.defaults.headers.common["Authorization"] = `Bearer ${t}`;
      setToken(t);
      await fetchUser();
    }
    
    return res.data;
  };

  const verifyOtp = async (email, otp) => {
    const res = await api.post("/email/verify", { email, otp });
    const t = res.data.token;
    
    if (!t) throw new Error('Invalid verification response');

    localStorage.setItem("token", t);
    api.defaults.headers.common["Authorization"] = `Bearer ${t}`;
    setToken(t);
    
    await fetchUser();
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout API failed", error);
    } finally {
      localStorage.removeItem("token");
      delete api.defaults.headers.common["Authorization"];
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      loading, 
      login, 
      register, 
      verifyOtp,
      logout,
      fetchUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
