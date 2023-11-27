import React, {useState, useEffect} from "react";
import {useParams } from "react-router-dom";
import './EditSocials.css'
import { convertToBase64 } from "../components/Stempel";
import { useNavigate } from 'react-router-dom';
function EditSocials() {

    const navigate = useNavigate();
    const { email } = useParams();
    const [error, setError] = useState(null);
    const [pointsPerCent, setPointsPerCent] = useState(0)
    const [logo, setLogo] = useState('')
    const [facebook, setFacebook] = useState('')
    const [instagram, setInstagram] = useState('')
    const [id, setId] = useState('')
    const [isLokal, setIsLokal] = useState(false)
    const [oldId, setOldId] = useState('')
    

    useEffect(() => 
    {
        fetch(`http://localhost:3001/api/getlokal?email=${email}`)
        .then((response) => {
            if (!response.ok) {
                
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then((data) => {
        
            if(!data || data.length == 0)
            {
                setError("Verbindungsfehler");
            }
            else 
            {
                setId(data[0].ID)
                setOldId(data[0].ID)
                setLogo(data[0].LogoURL)
                setFacebook(data[0].Facebook)
                setInstagram(data[0].Instagram)
                if(data[0].Lokaltyp == "lokal")
                {
                    setIsLokal(true)
                }
            }

        })
        .catch((error) => {
            setError("Verbindungsfehler");
        });
    },[])


    const handleSubmit = async(e) => {
        e.preventDefault();
        console.log("start")
        if(id && id.length > 0 && id != oldId)
        {
            fetch(`http://localhost:3001/api/getlokalbyid?id=${id}`)
            .then((response) => {
                if (!response.ok) {
                    
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((data) => {
            
                if(!data || data.length == 0)
                {
                    finishUpdate();
                }
                else 
                {
                    setError("LokalID bereits vorhanden")
                }

            })
            .catch((error) => {
                setError("Verbindungsfehler");
            });
        }
        else{
            finishUpdate();
        }
    }


    const finishUpdate = async (e) => {

        const i = parseInt(pointsPerCent)
        if(isNaN(i))
        {
            setPointsPerCent(0)
        }
        else{
            setPointsPerCent(i)
        }

        const data = {
            ID: id,
            LogoURL: logo,
            Facebook: facebook,
            Instagram: instagram,
            PunktePerCent: pointsPerCent,
            oldID: oldId
        }
        
        try {
            const response = await fetch('http://localhost:3001/api/updatesocials', {
                method: 'POST',
                headers: {
                'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
            console.log("resp",response)
            if (response.ok) {
                // Data updated successfully
                alert("Gespeichert")
                navigate('/user');
            } else {
                // Handle error case
                setError('Error updating data');
            }
            } catch (error) {
            console.error(error);
            setError('Error updating data');
            }
        
        
       
    };
    return (
        <div className ="edit-socials">
        <h1>Socials bearbeiten</h1>
        <h2>{error}</h2>
        {<form onSubmit={handleSubmit}>

            <label></label>

            {isLokal && <div>
                <label>LokalID</label>
                <input type="text" value={id} onChange={(e) => setId(e.target.value)} ></input>

                <label>Punkte pro Cent</label>
                <input type="text" value={pointsPerCent} onChange={(e) => setPointsPerCent(e.target.value)} ></input>
            </div>}

            <label>Profilbild-Link:</label>
            <input type="text" value={logo} onChange={(e) => setLogo(e.target.value)} ></input>
            <img className="logo" src={logo} width="100" height="100" alt="Kein oder ungültiger LogoLink"/><br/>
            
            <label>Link zu Facebook</label>
            <input type="text" value={facebook} onChange={(e) => setFacebook(e.target.value)} ></input>
            
            <label>Link zu Instagram</label>
            <input type="text" value={instagram} onChange={(e) => setInstagram(e.target.value)} ></input>


            <button>Speichern</button>
            
        </form>}
        </div>
        
    )

}

export default EditSocials;