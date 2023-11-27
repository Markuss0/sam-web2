import { Link, useNavigate } from 'react-router-dom';
import React, {useState} from "react";

const Stempel = ({ stempellist, nfc, ordered, refreshParent }) => {

  const navigate = useNavigate();
  const nfcids = [1,2]
  const handleDelete = (id, event) => {
    event.preventDefault();
    
    const response = window.confirm("Stempelkarte löschen?")
    if(response)
    {
      fetch(`http://localhost:3001/api/deletestempel/${id}`, {
        method: 'DELETE',
      })
        .then((response) => {
          if (response.ok) {
            console.log('Data deleted successfully');

              
            
            refreshParent();
          } else {
            console.error('Error deleting data');
          }
        })
        .catch((error) => {
          console.error('Error deleting data:', error);
        });
    }
  }

  function showStatistics(id)
  {
    console.log("CLICK",id)
    navigate(`/stempelstatistik/${id}`)
  }



    return (
      <div className="stempel-list">
        {stempellist.map((stempel,index) => (
          <div className="stempel" key={stempel.ID} >
            <div className="stempel-content">
              <h1>{(nfc && nfcids[index]) || stempel.Produkt}</h1>
              <h2>{stempel.ProduktID}</h2>
              <p>{stempel.Beschreibung}</p>
              <p>{stempel.Anzahl + " Stempel"}</p>
            </div>
            <div className="stempel-image">
              <img className="img-left"
                src={require("../images/backgrounds/" + stempel.HintergrundID + ".png")}
                width="80"
                height="80"
              />
              <img className="img-right"
                src={require("../images/backgrounds/" + stempel.HintergrundID + ".png")}
                width="80"
                height="80"
              />
               <img 
                src={require("../images/icons/" + convertToBase64(stempel.StempelID)+ ".png")}
                width="80"
                height="80"
              />
              {!nfc && <a href="#" onClick={(event) => handleDelete(stempel.ID, event)}><img className="icon"
                src={require("../delete.png")}
                width="13"
                height="20"
              /></a>}
              {!nfc &&<Link to={`/editstempel/${stempel.ID}`}><img className="icon"
                src={require("../edit.png")}
                width="20"
                height="20"
              /></Link>}
              {!ordered &&nfc &&<Link to={`/editstempel/nfc${stempel.ID}`}><img className="icon"
                src={require("../edit.png")}
                width="20"
                height="20"
              /></Link>}
              {!nfc &&<Link to={`/stempelstatistik/${stempel.ID}`}><img className="icon"
                src={require("../statistics.png")}
                width="20"
                height="20"
              /></Link>}
              {nfc &&<Link to={`/stempelstatistik/nfc${stempel.ID}`}><img className="icon"
                src={require("../statistics.png")}
                width="20"
                height="20"
              /></Link>}
            </div>
          </div>
        ))}
      </div>
    );
  }

export default Stempel;
   
export function convertToBase64(number) {
  const first = Math.floor(number / 64);
  let firstChar;
  if (first >= 10) {
    firstChar = String.fromCharCode('A'.charCodeAt(0) + first - 10);
  } else {
    firstChar = first.toString();
  }
  const second = number % 64;
  let secondChar;
  if (second >= 10) {
    secondChar = String.fromCharCode('A'.charCodeAt(0) + second - 10);
  } else {
    secondChar = second.toString();
  }

  return firstChar + secondChar;
}