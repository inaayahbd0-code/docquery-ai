import { Navigate } from "react-router-dom";

const isLoggedIn = () => {
    try {
        const payload = localStorage.getItem("token").split(".")[1];
        const { exp } = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
        return exp * 1000 > Date.now();
    } catch {
        return false;
    }
};

export const ProtectedRoute = ({ children }) =>
    isLoggedIn() ? children : <Navigate to="/" replace />;

export const PublicOnlyRoute = ({ children }) =>
    isLoggedIn() ? <Navigate to="/dashboard" replace /> : children;