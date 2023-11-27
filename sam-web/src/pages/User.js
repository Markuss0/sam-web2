import React, {useEffect,useState} from "react";
import {auth} from '../firebase';
import './User.css'
import Stempel from "../components/Stempel";
import { Link } from 'react-router-dom';
import { formatDate } from "../Utlis";

function User() {

    const [email, setEmail] = useState(null)
    const [error, setError] = useState(null)
    const [lokalID, setLokalId] = useState('')
    const [lokalName, setLokalName] = useState(null)
    const [stempel, setStempel] = useState(null)
    const [refresh, setRefresh] = useState(false);
    const [addStempel, setAddStempel] = useState(false)
    const [multipleStempelAbo, setMultipleStempelAbo] = useState(false)
    const [nfc, setNfc] = useState(false)
    const [nfcStempel, setNfcStempel] = useState(null)
    const [amountNFC, setAmountNFC] = useState(0)
    const [ordered, setOrdered] = useState(false)
    const [verein, setVerein] = useState(false)
    
    const [logo, setLogo] = useState('')
    const [facebook, setFacebook] = useState('')
    const [instagram, setInstagram] = useState('')
    const [abo, setAbo] = useState(null)
    const [subscriptionID, setSubscriptionID] = useState(null)
    const [punktePerCent, setPunktePerCent] = useState(0)
    const [isLokal, setIsLokal] = useState(false)

    useEffect(() => {
        const authState = auth.onAuthStateChanged((authUser) => {
          if (authUser) {
            setEmail(authUser.email);
          } else {
            setEmail(null);
          }
        });
      
        return () => {
          // Unsubscribe from the auth state changes when the component unmounts.
          authState();
        };
      }, []);

    useEffect(() => {
        if(email)
        {
            fetch(`http://localhost:3001/api/getlokal?email=${email}`)
            .then((response) => {
                if (!response.ok) {
                    setError("Verbindungsfehler1")
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((data) => {
            
                if(!data || data.length == 0)
                {
                    setError("Verbindungsfehler2")
                }
                else{
                    const lname = data[0].Name
                    const lid = data[0].ID
                    setLokalId(lid)
                    setLokalName(lname)
                    setLogo(data[0].LogoURL)
                    setFacebook(data[0].Facebook)
                    setInstagram(data[0].Instagram)
                    const aboloc = data[0].Abo //local variable is accessed directly
                    setAbo(aboloc)
                    setSubscriptionID(data[0].SubscriptionID)
                    setPunktePerCent(data[0].PunktePerCent)
                    if(data[0].Lokaltyp == "lokal")
                    {
                        setIsLokal(true)
                    }
                    else{
                        setVerein(true)
                    }
                    if(aboloc != "BASIC")
                    {
                        setMultipleStempelAbo(true)
                    }
                    if(data[0].Lokaltyp != "lokal" || aboloc == "PREMIUM")
                    {
                        console.log("lid",data)
                        setNfc(true)
                       
                        //CHECK IF NFC STEMPEL ARE ORDERED
                        fetch(`http://localhost:3001/api/getorder?lokal=${lname}`)
                        .then((response) => {
                            if (!response.ok) {
                                setError("Verbindungsfehler1")
                                throw new Error('Network response was not ok');
                            }
                            return response.json();
                        })
                        .then((data) => {
                    
                        if(!data)
                        {
                            setError("Verbindungsfehler2")
                        }
                        else if (data.length >0){

                            console.log("order", data)

                            setOrdered(true)
                                
                        }

                        })
                        .catch((error) => {
                            console.error(error);
                            setError("Verbindungsfehler3")
                        });
                    }

                }

            })
            .catch((error) => {
                console.error(error);
                setError("Verbindungsfehler3")
            });
        }
        
    },[email])

    useEffect(()=> {
        if(lokalID.length > 0 && lokalName)
        {
            fetch(`http://localhost:3001/api/getstempel?lokalname=${lokalName}`)
            .then((response) => {
                if (!response.ok) {
                    setError("Verbindungsfehler4")
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((data) => {
            
                setStempel(data)
            })
            .catch((error) => {
                console.error(error);
                setError("Verbindungsfehler5")
            });

            
        }
        
    },[lokalID,lokalName, refresh])


    useEffect(() => {

        if(nfcStempel)
        {
            setAmountNFC(nfcStempel.length)
        }

    },[nfcStempel])

    useEffect(() => {
        console.log("NFCAM",amountNFC)
    },[amountNFC])

    useEffect(() => {
        console.log("STEMPELUPDATE", stempel)
        if(!verein && !stempel)
        {
            setAddStempel(true)
        }

        if(stempel || verein)
        {
            if(stempel)
            {
                setAddStempel(multipleStempelAbo || stempel.length == 0)
            }
            

            if(nfc)
            {
                fetch(`http://localhost:3001/api/getnfcstempel?lokalname=${lokalName}`)
                .then((response) => {
                    if (!response.ok) {
                        setError("Verbindungsfehler4")
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                .then((data) => {
                    setNfcStempel(data)
                    console.log("nfcdata" , data)
                })
                .catch((error) => {
                    console.error(error);
                    setError("Verbindungsfehler5")
                });
            }
        }
        

        

    },[stempel,nfc])

    const refreshParent = () => {
        setRefresh(!refresh);
      };


    

    async function submitNFCOrder() {
        await fetch('http://localhost:3001/api/insertorder', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({Lokal: lokalName, Versendet : false}),
          })
            .then((response) => response.json())
            .then((data) => {
              if (data.error) {
                // Handle server error
                console.error(data.error);
              } else {
                setOrdered(true)
                
                console.log(data.message);
              }
            })
            .catch((error) => {
              // Handle network errors
              console.error(error);
            });
    }

   
    return (
        <div className="user">
            {email && <h1>Eingeloggt als: {email}</h1>}
            <h2>{error}</h2>
            {abo &&!verein && <h5>Aktuelles Abo: {abo} {abo == "BASIC" && subscriptionID && "(Gülig bis " + formatDate(subscriptionID) + ")"}  </h5>}<br/>

            
            {abo && (abo != "BASIC" || subscriptionID) && <div>{!verein && stempel && <h3>Meine Stempel</h3>}
                {!verein && stempel && <Stempel stempellist={stempel} nfc={false} ordered={false} refreshParent={refreshParent}/>}
                {!verein && addStempel && lokalID && lokalID.length > 0 && <Link to={`/editstempel/new${lokalName}`}><img className="icon-plus"
                    src={require("../plus.png")}
                    width="40"
                    height="40"
                /></Link>}
                {!verein && !addStempel && <Link to="/price" className="link">Um weitere Stempel hinzuzufügen, upgrade dein Abo.</Link>}
                {!verein && addStempel && (!lokalID || lokalID.length == 0) && <Link to={`/editsocials/${email}`} className="link">Um Stempel hinzuzufügen, lege eine LokalID fest.</Link>}
                {nfcStempel && <h3><br/><br/>Meine NFC-Stempel</h3>}
                {nfcStempel && <Stempel stempellist={nfcStempel} nfc={nfc} ordered={ordered} refreshParent={refreshParent}/>}
                {nfcStempel && !ordered && amountNFC < 2 && <Link to={`/editstempel/newnfc${amountNFC}${lokalName}`}><img className="icon-plus"
                    src={require("../plus.png")}
                    width="40"
                    height="40"
                /></Link>}
                {!ordered && amountNFC >= 1 && <div><br/><button onClick={submitNFCOrder} >Stempel bestellen</button></div>}
                {ordered && <h4>NFC-Stempel bestellt ✔</h4>}


                <br/><br/>
                {<div className="socials">
                    <div className="socials-title"><h3>Persönliche Daten</h3>
                    
                    <Link to={`/editsocials/${email}`}><img className="icon"
                    src={require("../edit.png")}
                    width="20"
                    height="20"
                /></Link>
                    </div>
                    {isLokal && <div>
                        <p>LokalID: {!lokalID && "leer"} {lokalID}</p>
                        <p>Punkte pro Cent: {punktePerCent}</p>
                    </div>}
                    <p>Profilbild {!logo && "(keines)"}</p>
                    {logo && logo.length> 0 && <img className="logo" src={logo} width="100" height="100" alt="Kein oder ungültiger LogoLink"/>}
                    

                    <p>Link zum Facebook Account: {!facebook && "leer"} {<a href={facebook}>{facebook}</a>}</p>
                    <p>Link zum Instagram Account: {!instagram && "leer"} {<a href={instagram}>{instagram}</a>}</p>
                    
                </div>}

           
            </div>}
            {abo && abo == "BASIC" && !subscriptionID && <div> <Link to="/price" className="abo-link">Dein Probemonat ist vorbei, entscheide dich für eines unserer Abos :)</Link></div>}
            
        </div>
    )
}

export default User;