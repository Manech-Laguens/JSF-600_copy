import { Navigate } from "react-router-dom";
// protection en cas de tentative d'acces sans token .
// si token alors ok pour aller sur chat sinon renvoi vers la home page

const ProtectedRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  if (!isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
