import React, {useState} from "react";
import {signInWithEmailAndPassword} from "firebase/auth"
import {auth} from '../firebase';
import './Login.css'
import { useNavigate } from 'react-router-dom';

function Login() {

    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)

    const handleSubmit = async(e) => {
        e.preventDefault();
        setError(null)
        signInWithEmailAndPassword(auth, email, password)
        .then(function() {
            alert('Logged in!')
            navigate('/');
        })
        .catch(function(error) {
            // Firebase will use this to alert of its errors
            var error_code = error.code
            var error_message = error.message

           
            setError("Ungültiger Login")
          })
    }

    return (
        <div className ="login">
            <h1>Login</h1><br/>
            <h2>{error}</h2>
            <form onSubmit={handleSubmit}>
                
                <label>Email</label>
                <input type="text" required value={email} onChange={(e) => setEmail(e.target.value)}></input>

                <label>Passwort</label>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}></input>

                <button>Login</button>

            </form></div>
    )
}

export default Login;