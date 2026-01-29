import { useForm } from "react-hook-form";
import axios from "axios";

export function SignIn() {
  const { register, handleSubmit } = useForm();

  async function handleFormSubmit(e) {
    console.log(e);

    try {
      await axios.post("http://localhost:3000/auth/login", { ...e });
    } catch (err) {
      console.error("Erreur lors de la demande de connexion ");
    }
  }

  return (
    <>
      <form className="Register" onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="Connexion">
          <h3>Connexion</h3>
          <p>Email</p>
          <input {...register("email")} className="inputbox" type="email" />

          <p>Mot de passe</p>
          <input
            {...register("password")}
            className="inputbox"
            type="password"
          />
          <div>
            <button type="submit">Connexion</button>
          </div>
        </div>
      </form>
    </>
  );
}
