import "./RegLog.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetcher } from "../../lib/axios";

export default function RegLog() {
  const navigate = useNavigate;
  const [registerData, setRegisterData] = useState({
    name: "",
    username: "",
    email: "",
    birthDate: "",
    password: "",
    confirmPassword: "",
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e, formType) => {
    const { name, value } = e.target;
    if (formType === "register") {
      setRegisterData((prev) => ({ ...prev, [name]: value }));
    } else {
      setLoginData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!registerData.birthDate) {
      return;
    }

    try {
      const dataPreparee = {
        ...registerData,
        birthDate: new Date(registerData.birthDate).toISOString(),
      };
      console.log(dataPreparee);

      await fetcher({
        url: "/auth/register",
        method: "POST",
        data: dataPreparee,
      });
      alert("Inscription réussie ! Connectez-vous.");
    } catch (err) {
      console.error("Erreur inscription:");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetcher({
        url: "/auth/login",
        method: "POST",
        data: loginData,
      });

      if (response.token) {
        localStorage.setItem("token", response.token);

        navigate("/chat");
      }
    } catch (err) {
      console.error("Erreur sur la connexion dans reglor.jsx");
    }
  };

  return (
    <div>
      <header className="header">
        <h1 className="titre">Discordeux</h1>
        <h2 className="titre">Comme discord mais en moins bien</h2>
      </header>

      {/* form inscription*/}
      <div className="forms-container">
        <form className="form-inscription" onSubmit={handleRegister}>
          <div className="input-field">
            <label className="input-label">Nom</label>
            <input
              className="input"
              type="text"
              placeholder="Jean"
              value={registerData.name}
              onChange={(e) =>
                setRegisterData({ ...registerData, name: e.target.value })
              }
            />
          </div>

          <div className="input-field">
            <label className="input-label">Nom d'utilisateur</label>
            <input
              className="input"
              type="text"
              placeholder="JeanDu75"
              value={registerData.username}
              onChange={(e) =>
                setRegisterData({ ...registerData, username: e.target.value })
              }
            />
          </div>

          <div className="input-field">
            <label className="input-label">Anniversaire</label>
            <input
              className="input"
              type="date"
              placeholder="Value"
              value={registerData.birthDate}
              onChange={(e) =>
                setRegisterData({ ...registerData, birthDate: e.target.value })
              }
            />
          </div>

          <div className="input-field">
            <label className="input-label">Email</label>
            <input
              className="input"
              type="email"
              placeholder="Value"
              value={registerData.email}
              onChange={(e) =>
                setRegisterData({ ...registerData, email: e.target.value })
              }
            />
          </div>

          <div className="input-field">
            <label className="input-label">Mot de passe</label>
            <input
              className="input"
              type="password"
              placeholder="Value"
              value={registerData.password}
              onChange={(e) =>
                setRegisterData({ ...registerData, password: e.target.value })
              }
            />
          </div>

          <div className="input-field">
            <label className="input-label">Confirmation Password</label>
            <input
              className="input"
              type="password"
              placeholder="Value"
              value={registerData.confirmPassword}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  confirmPassword: e.target.value,
                })
              }
            />
          </div>

          <div className="button">
            <button className="submit-button" type="submit">
              S'inscrire
            </button>
          </div>
        </form>

        {/* form connexion */}
        <form className="form-inscription" onSubmit={handleLogin}>
          <div className="input-field">
            <label className="input-label">Email</label>
            <input
              className="input"
              type="email"
              placeholder="Value"
              value={loginData.email}
              onChange={(e) =>
                setLoginData({ ...loginData, email: e.target.value })
              }
            />
          </div>

          <div className="input-field">
            <label className="input-label">Mot de passe</label>
            <input
              className="input"
              type="password"
              placeholder="Value"
              value={loginData.password}
              onChange={(e) =>
                setLoginData({ ...loginData, password: e.target.value })
              }
            />
          </div>

          <div className="button">
            <button className="submit-button" type="submit">
              Se connecter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
