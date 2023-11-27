import React, {useState, useEffect} from "react";
import {useParams } from "react-router-dom";
import './StempelStatistik.css'
import { convertToBase64 } from "../components/Stempel";
import { useNavigate } from 'react-router-dom';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
  } from 'chart.js';
  import { Bar } from 'react-chartjs-2';
function StempelStatistik() {

    const navigate = useNavigate();
    const { id } = useParams();
    const [stempel, setStempel] = useState(null);
    const [data, setData] = useState(null)
    const [amountStempelkarten, setAmountStempelkarten] = useState(0)
    const [amountStempel, setAmountStempel] = useState(0)
    const [amountStempelkartenEingeloest, setAmountStempelkartenEingeloest] = useState(0)
    const [amountStempelkartenActive, setAmountStempelkartenActive] = useState(0)
    const [date, setDate] = useState(null)
    const [months, setMonths] = useState([])
    const [amountStempelC, setAmountStempelC] = useState(0)
    const [amountStempelkartenEingeloestC, setAmountStempelkartenEingeloestC] = useState(0)
    const [amountStempelkartenActiveC, setAmountStempelkartenActiveC] = useState(0)
    const [chartData, setChartData] = useState(null)


    useEffect(() => 
    {
        console.log(id)
        
        if(id.startsWith('nfc'))
        {
            fetch(`http://localhost:3001/api/getnfcstempelbyid?id=${id.substring(3)}`)
            .then((response) => {
                if (!response.ok) {
                  
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((data) => {
                if(data && data.length>0){
                    setStempel(data[0])
                    
                }

            })
            .catch((error) => {
                console.error(error);
                
            });
        }
        else
        {
            fetch(`http://localhost:3001/api/getstempelbyid?id=${id}`)
            .then((response) => {
                if (!response.ok) {
                   
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((data) => {
                if(data && data.length>0){
                    setStempel(data[0])
                }

            })
            .catch((error) => {
                console.error(error);
            });
        }
    },[])

    useEffect(() => 
    {
        if(stempel)
        {
            getStatistics()
        }

    },[stempel])

    async function getStatistics()
    {
        await fetch(`http://localhost:3001/api/getstatistics/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ProduktID: stempel.ProduktID, Lokal: stempel.Lokal})
        })
            .then((response) => {
                if (!response.ok) {
                    
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((data) => {

                ChartJS.register(
                    CategoryScale,
                    LinearScale,
                    BarElement,
                    Title,
                    Tooltip,
                    Legend
                  );

                let s = 0;
                let sk = 0;
                let ske = 0;
                let currentDate = new Date();

                // Extract the current month and year
                let currentMonth = currentDate.getMonth() + 1; // Months are zero-based, so add 1
                let currentYear = currentDate.getFullYear();
          
                // Format the result as "MM.YYYY"
                let formattedResultCurrent = `${currentMonth < 10 ? '0' : ''}${currentMonth}.${currentYear}`;
                setDate(formattedResultCurrent)
            
                console.log("data, ", data)

                const tempMonths = []
                const labels = []
                const ds = []
                const dska = []
                const dske = []
                data.forEach((entry) => {
                    s += entry.Stempel
                    sk += entry.Stempelkarten
                    ske += entry.StempelkartenEingeloest
                    const formattedDate = convertDate(entry.Monat)
                    const monthEntry = {value: entry.Monat, label: formattedDate}
                    console.log("ment", monthEntry)
                    tempMonths.push(monthEntry)
                    labels.push(formattedDate)
                    ds.push(entry.Stempel)
                    dska.push(entry.Stempelkarten-entry.StempelkartenEingeloest)
                    dske.push(entry.StempelkartenEingeloest)

                })
                setMonths(tempMonths)
                setAmountStempel(s)
                setAmountStempelkarten(sk)
                setAmountStempelkartenEingeloest(ske)
                setAmountStempelkartenActive(sk-ske)
                setData(data)
                setChartData({labels, datasets: [
                    {
                        label: 'Stempel insgesamt',
                        data: ds,
                        backgroundColor: 'rgba(0, 139, 139, 0.5)',
                    },
                    {
                        label: 'eingelöste Stempelkarten',
                        data: dske,
                        backgroundColor: 'rgba(255, 228, 196, 0.5)',
                    },
                    {
                        label: 'aktivierte Stempelkarten',
                        data: dska,
                        backgroundColor: 'rgba(255, 99, 132, 0.5)',
                    },
                ],
                })
               

            })
            .catch((error) => {
                console.log("Verbindungsfehler");
            })
    }

    const convertDate = (monthstring) =>
    {
        const [month, year] = monthstring.split('.');

        // Create a new Date object by parsing the month and year
        const date = new Date(`${year}-${month}-01`); // Using '01' for day as we don't have that information

        // Options for formatting the date
        const options = { year: 'numeric', month: 'long' };

        // Format the date into the desired output
        const formattedDate = date.toLocaleDateString('de-DE', options);
        return formattedDate;
    }

    const handleChange = (event) => {
        setDate(event.target.value);
        
    };


    useEffect(() => {
        if(data)
        {
            const foundEntry = data.find(entry => entry.Monat === date)
            setAmountStempelC(foundEntry.Stempel)
            setAmountStempelkartenActiveC(foundEntry.Stempelkarten-foundEntry.StempelkartenEingeloest)
            setAmountStempelkartenEingeloestC(foundEntry.StempelkartenEingeloest)
        }
    },[date])

    useEffect(() => {
        console.log("mons",months)
    },[months])
    
    return (
        <div>
       {stempel && <div className="stempelbatch" key={stempel.ID} >
            <div className="stempel-content">
              <h1>{stempel.Produkt}</h1>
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
            </div>
          </div>}
          <h1>Statistiken insgesamt</h1>
          {data && <div className="stat" ><div className="info">Stempel insgesamt: {amountStempel}</div> 
                        <div className="info">eingelöste Stempelkarten: {amountStempelkartenEingeloest} </div>
                        <div className="info">aktivierte Stempelkarten: {amountStempelkartenActive} </div>   
        </div>}
        {chartData && <Bar className="chart" data={chartData} />}
        <h1>Statistiken per Monat</h1>
        <h3>Monat auswählen</h3>
        <select className="options" value={date} onChange={handleChange}>
        {months.map((option) => (
          <option value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <div className="stat" ><div className="info">Stempel insgesamt: {amountStempelC}</div> 
                        <div className="info">eingelöste Stempelkarten: {amountStempelkartenEingeloestC} </div>
                        <div className="info">aktivierte Stempelkarten: {amountStempelkartenActiveC} </div>   
      </div>
     
          </div>
          
    )

   
}

export default StempelStatistik;