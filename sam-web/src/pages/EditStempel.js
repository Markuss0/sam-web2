import React, {useState, useEffect} from "react";
import {useParams } from "react-router-dom";
import './EditStempel.css'
import { convertToBase64 } from "../components/Stempel";
import { useNavigate } from 'react-router-dom';
function EditStempel() {

    const navigate = useNavigate();
    const { id } = useParams();
    const [stempel, setStempel] = useState(null);
    const [error, setError] = useState(null);
    const [iconCategory, setIconCategory] = useState(null);
    const [filteredIcons, setFilteredIcons] = useState(null)

    const backgrounds = Array.from({ length: 29 }, (_, index) =>  (index + 1));
    const icons = ["00","01","02","03","04","05","06","07","08","09","0A","0B","0C","0D","0E","0F","10","11","12","13","14","15","16","17","18","19","1A","20","21","22","23","24","25","26","27","28","29","2A","2B","2C","2D","2E","2F","2G","2H","2I","2J","2K","2L","2M","2N","2O","30","31","32","33","34","40","41","42","43","44","45","50","51","52","53","54","55","56","60","61","62","63","64","65","66","70","71","72","73","74","75","80","81","82","83","84","90","91","92","93","94","95","96","A0","A1","A2","A3","A4","A5","A6","B0","B1","B2","B3","B4","B5","C0","C1","C2","C3","C4","D0","D1","D2","D3","D4","E0","E1","E2","E3","E4","E5","E6","F0","F1","F2","F3","F4","F5","F6","F7","F8","F9","FA","FB","G0","G1","G2","G3","G4","G5","G6","G7","G8","G9","GA","GB","GC","GD","GE","GF","GG"];
    const [originalName, setOriginalName] = useState(null)
    const [newStempel, setNewStempel] = useState(false)
    const [nfc, setNfc] = useState(false)

    useEffect(() => 
    {
        console.log(id)
        if(!id.startsWith('new'))
        {
            if(id.startsWith('nfc'))
            {
                fetch(`http://localhost:3001/api/getnfcstempelbyid?id=${id.substring(3)}`)
                .then((response) => {
                    if (!response.ok) {
                        setError("Verbindungsfehler4")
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
                        setStempel(data[0])
                        setOriginalName(data[0].ProduktID)
                        setNfc(true)
                    }

                })
                .catch((error) => {
                    console.error(error);
                    setError("Verbindungsfehler5")
                });
            }
            else
            {
                fetch(`http://localhost:3001/api/getstempelbyid?id=${id}`)
                .then((response) => {
                    if (!response.ok) {
                        setError("Verbindungsfehler4")
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                .then((data) => {
                    console.log("DATA", data)
                    if(!data || data.length == 0)
                    {
                        setError("Verbindungsfehler2")
                    }
                    else{
                        setStempel(data[0])
                        setOriginalName(data[0].ProduktID)
                    }

                })
                .catch((error) => {
                    console.error(error);
                    setError("Verbindungsfehler5")
                });
            }


            
        }
        else if (!id.startsWith("newnfc")){
            setStempel({Lokal: id.substring(3), ProduktID: "", Beschreibung: "", Anzahl: "",HintergrundID: -1, StempelID: -1, ID: "", Produkt: ""})
            setNewStempel(true)
        }
        else{
            setStempel({Lokal: id.substring(7), ProduktID: "", Beschreibung: "", Anzahl: "",HintergrundID: -1, StempelID: -1, ID: "", NFCID: id[6]})
            setNewStempel(true)
            setNfc(true)
            console.log("stempsdfel", id.substring(6))
        }
        
    },[])


    async function updateID()
    {
        console.log("yay")
        const encoder = new TextEncoder();
        const data = encoder.encode(stempel.Lokal + "%" +stempel.ProduktID);
    
        // Create a hash of the data
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    
        // Convert the hash to a hexadecimal string
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
        stempel.ID = hashHex;
    }

    useEffect(() => 
    {
        if(stempel)
        {
            var categoryName = convertToBase64(stempel.StempelID)[0];
            
            //setIconCategory(icons.filter((str) => str.startsWith(categoryName)));
            setIconCategory(categoryName)
            updateID()

        }
        console.log("STEMPEL", stempel)
    },[stempel])


    useEffect(() => 
    {
        setFilteredIcons(icons.filter((str) => str.startsWith(iconCategory)))
    },[iconCategory])

    const handleImageClickBackground = (imageName) => {
        setStempel({...stempel, HintergrundID: imageName})
      };

      const handleImageClickIcon = (imageName) => {

        setStempel({...stempel, StempelID: convertFromBase64(imageName)})
      };

    const handleSubmit = async(e) => {
        e.preventDefault();

        if(stempel.Anzahl <= 0)
        {
            setError("Bitte positive Anzahl eingeben")
        }else if(!nfc && (newStempel || (stempel.ProduktID !== originalName)))
        {
            fetch(`http://localhost:3001/api/getstempelbyid?id=${stempel.ID}`)
            .then((response) => {
                if (!response.ok) {
                    setError("Verbindungsfehler4")
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((data) => {
                console.log("namecheck", data)
                if(data && data.length > 0)
                {
                    setError("Dieser Stempel existiert bereits")
                }
                else{
                    finishUpdate();
                    console.log("stempel",stempel)
                }

            })
            .catch((error) => {
                console.error(error);
                setError("Verbindungsfehler5")
            });
           
        }
        else
        {
            finishUpdate()
        }
        
      
    }

    const finishUpdate = async () => {
        console.log("before",stempel)
        if(!newStempel)
        {
            try {
                // Create a data object to send in the request body
                stempel.oldProdct = originalName;

                var url=""
                if(nfc)
                {
                    url = 'http://localhost:3001/api/updatenfcstempel'
                }
                else
                {
                    url = 'http://localhost:3001/api/updatestempel'
                }
                console.log("stempelfinal", stempel)
                const response = await fetch(url, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify(stempel),
                });
          
                if (response.ok) {
                  // Data updated successfully
                  alert("Stempel gespeichert")
                  navigate('/user');
                } else {
                  // Handle error case
                  setError('Error updating data');
                }
              } catch (error) {
                console.error(error);
                setError('Error updating data');
              }
        }
        else
        {
            if(stempel.HintergrundID == -1)
            {
                setError("Bitte Hintergrund auswählen")
            }
            else if(stempel.StempelID == -1)
            {
                setError("Bitte Icon auswählen")
            }
            else{
                var url=""
                if(nfc)
                {
                    url = 'http://localhost:3001/api/insertnfcstempel'
                }
                else
                {
                    url = 'http://localhost:3001/api/insertstempel'
                }


                await fetch(url, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(stempel),
                  })
                    .then((response) => response.json())
                    .then((data) => {
                      if (data.error) {
                        // Handle server error
                        console.error(data.error);
                      } else {
                        alert("Stempel gespeichert")
                        navigate('/user');
                        console.log(data.message);
                      }
                    })
                    .catch((error) => {
                      // Handle network errors
                      console.error(error);
                    });
            }
        }
       
    };

    const handleChange = (e) => {
        // Remove non-numeric characters from the input value
        const numericValue = e.target.value.replace(/[^0-9]/g, '');
        setStempel({...stempel, Anzahl: e.target.value});
    };
    const handleKeyDown = (e) => {
    // Allow only numeric characters (0-9) and the backspace key
    if (!/^\d$/.test(e.key) && e.key !== 'Backspace') {
        e.preventDefault();
    }
    };

    return (
        <div className = "parent">
        <div className ="edit-stempel">
        <h1>Stempel bearbeiten</h1>
        <h2>{error}</h2>
        {stempel &&<form onSubmit={handleSubmit}>

            <label>Name</label>
            {!nfc && <input type="text" required value={stempel.Produkt} onChange={(e) => setStempel({...stempel, Produkt: e.target.value})} ></input>}
            
            {!nfc && <label>Name auf Rechnung</label>}
            
            <input type="text" required value={stempel.ProduktID} onChange={(e) => setStempel({...stempel, ProduktID: e.target.value})} ></input>

            <label>Beschreibung</label>
            <input type="text" required value={stempel.Beschreibung} onChange={(e) => setStempel({...stempel, Beschreibung: e.target.value})}></input>
            <div>
            <label>Anzahl der Stempel</label>
            <input type="text" required value={stempel.Anzahl} onChange={handleChange} onKeyDown={handleKeyDown}></input>
            <label>Hintergrundbild auswählen</label>
            <div className="image-container">
            {backgrounds.map((imageName) => (
                <div
                    key={imageName}
                    className={`${stempel.HintergrundID === imageName ? 'image-item-selected' : 'image-item'}`}
                    onClick={() => handleImageClickBackground(imageName)}
                >
                    <img src={require(`../images/backgrounds/${imageName}.png`)} alt={imageName}
                    width="80"
                    height="80"
                     />
                    
                </div>
                ))}
            
            </div>
            <label>Icon für Stempel auswählen</label>
            {iconCategory  && <div className="icon-selector">
                <div className="dropdown">
                    <label>Kategorie</label>
                    <select value = {iconCategory} onChange={(e) => setIconCategory(e.target.value)}>
                        {newStempel &&  <option value ="G">Bitte Auswählen</option>}
                        <option value ="0">Bierflasche</option>
                        <option value ="1">Bierkrug</option>
                        <option value ="2">Limonade/Cocktails</option>
                        <option value ="3">Eis</option>
                        <option value ="4">Pizza</option>
                        <option value ="5">Burger</option>
                        <option value ="6">Kaffee</option>
                        <option value ="7">Döner</option>
                        <option value ="8">Sandwiches</option>
                        <option value ="9">Nudelbox</option>
                        <option value ="A">Hot Dog</option>
                        <option value ="B">Bratwurst</option>
                        <option value ="C">Frühstück</option>
                        <option value ="D">Billard</option>
                        <option value ="E">Dart</option>
                        <option value ="F">Kleidung</option> 
                        <option value ="G">Sport</option>
                    </select>
                </div>
                <div className="image-container">
                    {filteredIcons.map((imageName) => (
                        <div
                            key={imageName}
                            className={`${convertToBase64(stempel.StempelID) === imageName ? 'image-item-selected' : 'image-item'}`}
                            onClick={() => handleImageClickIcon(imageName)}
                        >
                            <img src={require(`../images/icons/${imageName}.png`)} alt={imageName}
                            width="80"
                            height="80"
                            />
                            
                        </div>
                        ))}
            
                </div>

            </div>}
            </div>
            

            <button>Speichern</button>
            
        </form>}
        </div>
        {stempel && stempel.HintergrundID > 0 && stempel.StempelID > 0 && <div className="example">
        <img className="img-background" src={require(`../images/backgrounds/${stempel.HintergrundID}.png`)} alt={stempel.HintergrundID}
                    width="160"
                    height="160"
                     />
        
        <img className="img-icon" src={require(`../images/icons/${convertToBase64(stempel.StempelID)}.png`)} alt={stempel.StempelID}
                    width="160"
                    height="160"
                    border-radius="10px"
                        />
        
        </div>}
        </div>
    )

    function convertFromBase64(base64number) {
        // Ensure that the input string has exactly 2 characters

        const base64String = base64number.toString();
        if (base64String.length !== 2) {
          throw new Error('Input string must have exactly 2 characters ' + base64String);
        }
      
        // Parse the first character to determine the first digit's value
        const firstChar = base64String[0];
        let firstDigit;
        if (firstChar >= 'A' && firstChar <= 'Z') {
          firstDigit = firstChar.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
        } else {
          firstDigit = parseInt(firstChar, 10);
        }
      
        // Parse the second character to determine the second digit's value
        const secondChar = base64String[1];
        let secondDigit;
        if (secondChar >= 'A' && secondChar <= 'Z') {
          secondDigit = secondChar.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
        } else {
          secondDigit = parseInt(secondChar, 10);
        }
      
        // Calculate the original number and return it
        const originalNumber = firstDigit * 64 + secondDigit;
        return originalNumber;
      }
}

export default EditStempel;