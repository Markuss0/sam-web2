import { Link } from 'react-router-dom';
import './Navbar.css';
import React, {useState} from 'react';
import {auth} from '../firebase';

function Navbar() {

    const [user, setUser] = useState(auth.currentUser);

    auth.onAuthStateChanged((authUser) =>
    {
        setUser(authUser)
    })

    const handleLogout = async ()=> {
       await auth.signOut()
    }


    return(
        <nav className='navbar'>
            <div className='description'>
            <a className='title' href="/">SAM</a>
            <h1>Sammle Smart</h1>
            </div>
            <div className='links'>
                <Link to="/about">About</Link>
                <Link to="/price">Prices</Link>
                {!user &&<Link to="/login">Login</Link>}
                {!user &&<Link to="/register">Registrieren</Link>}
                {user &&<Link to="/user"> <img
              src={require("../user.png")}
              alt="User"
              width="40"
              height="40"
            /></Link>}
                {user &&<Link to="/logout">Logout</Link>}
               
            </div>
        </nav>
    )
}

export default Navbar;