import React from "react";
import {auth} from '../firebase';
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Logout() {
    const navigate = useNavigate();
    const [user, setUser] = useState(auth.currentUser);

    auth.onAuthStateChanged((authUser) =>
    {
        setUser(authUser)
    })

    useEffect(() => 
    {
       handleLogout();
        
    },[])


    const handleLogout = async ()=> {
       await auth.signOut()
       navigate('/')
    }
    return (
        <div>
            <h1>About....</h1>
        </div>
    )
}

export default Logout;