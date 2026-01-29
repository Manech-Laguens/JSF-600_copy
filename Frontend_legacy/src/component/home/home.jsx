import "./home.scss";
import { Register } from "./register/register";
import { SignIn } from "./signIn/signin";

function Home() {
  return (
    <>
      <div className="app-home">
        <div className="Register">
          <Register />
        </div>
        <div className="SignIn">
          <SignIn />
        </div>
      </div>
    </>
  );
}

export default Home;
