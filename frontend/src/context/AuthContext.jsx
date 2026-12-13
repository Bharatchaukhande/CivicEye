import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../api/axios";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function loadUser() {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const response = await api.get("/users/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!ignore) {
          setUser(response.data);
        }
      } catch (error) {
        if (!ignore) {
          if ([401, 403].includes(error.response?.status)) {
            localStorage.removeItem("token");
            setToken(null);
          }

          setUser(null);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadUser();

    return () => {
      ignore = true;
    };
  }, [token]);

  async function login(email, password) {
    const credentials =
      typeof email === "object"
        ? email
        : { email, password };

    const response = await api.post(
      "/auth/login",
      credentials
    );

    const data = response.data;

    localStorage.setItem("token", data.token);

    setUser({
      userId: data.userId,
      fullName: data.fullName,
      username: data.username,
      role: data.role,
    });

    setToken(data.token);

    return data;
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        setUser,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}

export default AuthProvider;