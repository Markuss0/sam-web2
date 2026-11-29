import React, { useState, useEffect, useRef} from "react";
import {createUserWithEmailAndPassword, fetchSignInMethodsForEmail} from "firebase/auth"
import './Register.css'
import {auth} from '../firebase';
import { useNavigate } from 'react-router-dom';
import { QrReader } from "react-qr-reader";


function Register() {
    const videoRef = useRef();
    const navigate = useNavigate();
    const [lokaltype, setLokaltype] = useState('lokal')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [password2, setPassword2] = useState('')
    const [name, setName] = useState('')
    const [lokalname, setLokalname] = useState('')
    const [description, setDescripton] = useState('')
    const [adress, setAdress] = useState('')
    const [logo, setLogo] = useState('')
    const [facebook, setFacebook] = useState('')
    const [instagram, setInstagram] = useState('')

    
    const [error, setError] = useState(null)
    const [error2, setError2] = useState(null)
    const [coordinates, setCoordinates] = useState(null)
    const [isPending, setIsPending] = useState(true)

    const [lokalid, setLokalId] = useState('')
    const [pointsPerCent, setPointsPerCent] = useState(0)

    const [cameraActive, setCameraActive] = useState(false)
    const [qrData, setQrData] = useState(false)

    const handleSubmit = async(e) => {
        e.preventDefault();
        setError(null)
        if(tooLong([email,password,password2,name,lokalname,adress,logo,facebook,instagram]) || description.length > 250)
        {
            setError("Eingabe zu lang, Eingabe kann höchsten 100 Zeichen sein (bei Beschreibung 250).")
        }
        else if(password !== password2)
        {
            setError("Passwörter stimmen nicht überein")
        }
        else if(password.length < 6)
        {
            setError("Passwort muss mindestens 6 Zeichen haben")
        }
        else if(!validateEmail(email))
        {
            setError("Email ungültig")
        }
        else if(logo.length > 0 &&!isValidUrl(logo))
        {
            setError("Logolink ungültig")
        }
        else if(facebook.length > 0 &&!isValidUrl(facebook))
        {
            setError("Link zu Facebook ungültig")
        }
        else if(instagram.length > 0 &&!isValidUrl(instagram))
        {
            setError("Link zu Instagram ungültig")
        }
        else
        {
            checkEmailAvailability(email)
        }
    }

    const handleSubmit2 = (e) => {
        console.log(e);
        e.preventDefault();

        const i = parseInt(pointsPerCent)
        if(isNaN(i))
        {
            setPointsPerCent(0)
        }
        else{
            setPointsPerCent(i)
        }

        if(lokalid && lokalid.length > 0)
        {
            fetch(`http://localhost:3001/api/getlokalbyid?id=${lokalid}`)
            .then((response) => {
                if (!response.ok) {
                    
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((data) => {
            
                if(!data || data.length == 0)
                {
                    finishRegister();
                }
                else 
                {
                    setError2("LokalID bereits vorhanden")
                }

            })
            .catch((error) => {
                setError("Verbindungsfehler");
            });
        }
        else{
            finishRegister();
        }
       

        
    }

    const finishRegister = (e) => {
        createUserWithEmailAndPassword(auth, email, password)
        .then(async (userCredential) => {
            // Signed in
            const user = userCredential.user;
            console.log(user);
            var costring = coordinates.latitude + "," + coordinates.longitude
            
            const formData = {lokalid, lokalname, costring, description, logo, pointsPerCent, facebook, instagram, email, lokaltype}
            console.log(formData)
            try {
                const response = await fetch('http://localhost:3001/api/insertlokale', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify(formData),
                });
          
                if (response.ok) {
                  alert('Registrieren erfolgreich');
                  if(lokalid)
                  {
                    navigate('/price')
                  }
                  else{
                    navigate('/');
                  }
                  
                } else {
                  setError("Verbindungsfehler")
                }
              } catch (error) {
                console.error(error);
                setError("Verbindungsfehler")
              }

            
        })
        .catch((error) => {
            const errorCode = error.code;
            const errorMessage = error.message;
            setError(errorCode, errorMessage,email);
        });
        
       
    }

    const checkEmailAvailability = async (email) => {
        try {
          const methods = await fetchSignInMethodsForEmail(auth, email);
          
          // If methods is an empty array, the email is not in use.
          if (methods.length === 0) {
            checkLokalNameAvailability()
           
            return true;
          } else {
            setError("Email schon vergeben")
          }
        } catch (error) {
          console.error('Error checking email availability:', error);
          // Handle the error as needed
        }
      };


    const checkLokalNameAvailability = () => {

        fetch(`http://localhost:3001/api/getlokalbyname?lokal=${lokalname}`)
            .then((response) => {
                if (!response.ok) {
                    
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((data) => {
            
                if(!data || data.length == 0)
                {
                    geocodeAddress(adress)
                }
                else 
                {
                    setError("Lokalname bereits vergeben")
                }

            })
            .catch((error) => {
                setError("Verbindungsfehler");
            });


        
    }

    const isValidUrl = urlString=> {
        try { 
            return Boolean(new URL(urlString)); 
        }
        catch(e){ 
            return false; 
        }
    }

    useEffect(() => {
        if(coordinates)
        {
            setIsPending(false);
            if(!error && lokaltype === 'verein')
            {
                finishRegister();
            }
        }

    },[coordinates])


   

    const geocodeAddress = (address) => {
        fetch(`http://localhost:3001/api/geocode?address=${encodeURIComponent(address)}`)
        .then(res => {
            if (!res.ok) throw new Error('Address search is unavailable');
            return res.json();
        })
        .then(data => {
            if (data.results.length > 0) {
                const { lat, lng } = data.results[0].geometry;
                setCoordinates({ latitude: lat, longitude: lng, error: null });
               
               
                
              } else {
                setCoordinates({ error: 'Geocoding failed' });
                setError("ungültige Adresse");
            }
           
        })
        .catch(err => {
            if (err.name === 'AbortError') {
              console.log('fetch aborted')
            } else {
              // auto catches network / connection error
              setIsPending(false);
              setError("ungültige Adresse");
            }
          })
      };

    const validateEmail = (email) => {
        return String(email)
          .toLowerCase()
          .match(
            /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
          );
      };
      
    
    const tooLong = (arr) => {
        for(const el of arr)
        {
            if(el != null && el.length > 100)
            {
                return true;
            }
        }
        return false;
    }

    
    

    return (
        <div className ="register">
            <h1>Registrieren</h1><br/>
            <h2>{error}</h2>
            <h2>{error2}</h2>
            {(isPending || error) && <form onSubmit={handleSubmit}>
                <label>Ich betreibe ein(en)</label>
                <select value = {lokaltype} onChange={(e) => setLokaltype(e.target.value)}>
                    <option value ="lokal">Geschäft</option>
                    <option value = "verein">Verein</option>
                </select>
                <label>Email <span className="red-asterisk">*</span></label>
                <input type="text" required value={email} onChange={(e) => setEmail(e.target.value)}></input>

                <label>Passwort <span className="red-asterisk">*</span></label>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}></input>

                <label>Passwort wiederholen <span className="red-asterisk">*</span></label>
                <input type="password" required value={password2} onChange={(e) => setPassword2(e.target.value)}></input>

                <label>Vollständiger Name <span className="red-asterisk">*</span></label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)}></input>

                <label>Name des Lokals/Verein <span className="red-asterisk">*</span></label>
                <input type="text" required value={lokalname} onChange={(e) => setLokalname(e.target.value)}></input>

                <label>Beschreibung des Lokals/Verein <span className="red-asterisk">*</span></label>
                <textarea required value={description} onChange={(e) => setDescripton(e.target.value)}></textarea>
                
                <label>Adresse des Lokals/Verein <span className="red-asterisk">*</span></label>
                <input type="text" required value={adress} onChange={(e) => setAdress(e.target.value)}></input>

                

                <label>Die mit <span className="red-asterisk">*</span> markierten Felder sind Pflichtfelder</label><br/>
    <button>Weiter</button>

            </form>}

            {!isPending && !error && lokaltype == 'lokal' && <div>
            <div className="explanation">Die Kassen- /Lokal- ID ist im QR-Code einer Rechnung gespeichert. Du kannst sie auch später hinzuzufügen/ändern.</div><br/>
                <button onClick={() => setCameraActive(true)}>QR Code scannen</button>                    
                {cameraActive && !qrData && <QrReader
                    onResult={(result, error) => {
                        if (!!result) {
                            const qr = result?.text.split('_')[1]
                            if(qr != null)
                            {
                                
                                setLokalId(qr);
                                setQrData(true)
                                setError2(null)
                            }
                            else
                            {
                                setError2("QR-Code ungültig")
                            }

                           
                            setCameraActive(false)
                            const stream = videoRef.current.srcObject;
                            const tracks = stream.getTracks();

                            tracks.forEach(track => track.stop());
                            
                        }

                        if (!!error) {
                        console.info(error);
                        }
                    }}
                    style={{ width: '100%' }}
                    />}

                    </div>}
            {!isPending && !error && lokaltype == 'lokal' && <form onSubmit={handleSubmit2}>
                
                <label>Kassen- / Lokal- ID auf Rechnung </label>
                <input type="text" value={lokalid} onChange={(e) => setLokalId(e.target.value)}></input>
                
                
                <br/>

                <div className="explanation">Optional ist es möglich, den Kunden Punkte für den Einkauf bestimmter Produkte zu geben. Hier kann einstellen wie viele Punkte man für
                    einen ausgebenen Cent vergeben möchte.
                    
                </div>

                <label>Punkte per Cent</label>
                <input type="text" value={pointsPerCent} onChange={(e) => setPointsPerCent(e.target.value)}></input>

               
                <button>Weiter</button>

            </form>}
           

        </div>
    )
}

export default Register;