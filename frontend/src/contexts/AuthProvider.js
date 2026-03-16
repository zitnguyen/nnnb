import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext } from "react";
import { useAuthProvider } from "../hooks/useAuth";
const AuthContext = createContext(undefined);
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
export const AuthProvider = ({ children }) => {
    const auth = useAuthProvider();
    return _jsx(AuthContext.Provider, { value: auth, children: children });
};
