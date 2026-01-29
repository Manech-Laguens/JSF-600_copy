import { useForm } from "react-hook-form";
import axios from "axios";

export function Register() {
  const { register, handleSubmit } = useForm();

  async function handleFormSubmit(e) {
    console.log(e);
    const dateObj = new Date(e.birthDate);
    console.log(dateObj.toISOString());
    try {
      await axios.post("http://localhost:3000/auth/register", {
        ...e,
        birthDate: dateObj.toISOString(),
      });
    } catch (err) {
      console.error("Erreur lors de la demande d'inscription");
      console.error(err);
    }
  }

  return (
    <form className="Register" onSubmit={handleSubmit(handleFormSubmit)}>
      <div className="Register_info">
        <h3>Inscription</h3>
        <p>Email</p>
        <input {...register("email")} className="inputbox" type="email" />

        <p>Pseudo</p>
        <input {...register("pseudo")} className="inputbox" type="text" />

        <p>Nom utilisateur</p>
        <input {...register("username")} className="inputbox" type="text" />

        <p>Date de naissance</p>
        <input {...register("birthDate")} className="inputbox" type="date" />

        <p>Mot de passe</p>
        <input {...register("password")} className="inputbox" type="password" />
        <div>
          <button type="submit">Inscription</button>
        </div>
      </div>
    </form>
  );
}
