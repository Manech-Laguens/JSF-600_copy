import "./home.scss"
import { useState, useEffect } from 'react';
import axios from 'axios';

function Home() {

    const [email, setEmail] = useState("");
    const [pseudo,setPseuso] = useState("");
    const [nom, setNomSaisi] = useState("");
    const [birthday,setBirthday] = useState("");



    return (
        <>
            <div className="app-home">
                <div className="Register">
                    <div className="Register_info">
                        <h3>Inscription</h3>
                        <p>Email</p>
                        <input className="inputbox" type="email" name="email" />
                        
                        <p>Pseudo</p>
                        <input className="inputbox" type="text" name="displayName" />
                        
                        <p>Nom utilisateur</p>
                        <input className="inputbox" type="text" name="username" />
                        
                        <p>Date de naissance</p>
                        <input className="inputbox" type="date" name="birthday" />

                        <p>Mot de passe</p>
                        <input className="inputbox" type="password" name="password" />
                        <div>
                        <button>Inscriptiopn</button>

                        </div>
                        
                    </div>
                </div>

                <div className="Connexion">
                    <h3>Connexion</h3>
                    <p>Email</p>
                    <input className="inputbox" type="email" name="loginEmail" />
                    
                    <p>Mot de passe</p>
                    <input className="inputbox" type="password" name="loginPassword" />
                    <div>
                    <button>Connexion</button>

                    </div>

                </div>
            </div>
        </>
    );
}

export default Home;