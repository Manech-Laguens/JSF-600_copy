import "./RegLog.css";

export default function RegLog() {
  return (
    <>
      <header className="header">
        <h1 className="titre">Discordeux</h1>
        <h2 className="titre">Comme discord mais en moins bien</h2>
      </header>

      {/* form inscription*/}
      <div className="forms-container">
        <form className="form-inscription">
          <div className="input-field">
            <label className="input-label">Nom</label>
            <input className="input" type="text" placeholder="Jean" />
          </div>

          <div className="input-field">
            <label className="input-label">Nom d'utilisateur</label>
            <input className="input" type="text" placeholder="JeanDu75" />
          </div>

          <div className="input-field">
            <label className="input-label">Email</label>
            <input
              className="input"
              type="email"
              placeholder="jean@gmail.com"
            />
          </div>

          <div className="input-field">
            <label className="input-label">Mot de passe</label>
            <input className="input" type="password" placeholder="jean1234" />
          </div>

          <div className="button">
            <button className="submit-button" type="submit">
              S'inscrire
            </button>
          </div>
        </form>

        {/* form connexion */}
        <form className="form-inscription">
          <div className="input-field">
            <label className="input-label">Email</label>
            <input
              className="input"
              type="email"
              placeholder="jean@gmail.com"
            />
          </div>

          <div className="input-field">
            <label className="input-label">Mot de passe</label>
            <input className="input" type="password" placeholder="jean1234" />
          </div>

          <div className="button">
            <button className="submit-button" type="submit">
              Se connecter
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
