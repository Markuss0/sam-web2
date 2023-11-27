import React, {useState, useEffect} from 'react';
import './Price.css'
import {auth} from '../firebase';
import { Link, useNavigate } from 'react-router-dom';
import PayPalButton  from '../components/PayPalBtn'
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { formatDate } from '../Utlis'; 


function Price() {

  const navigate = useNavigate();
    const [email, setEmail] = useState(null)
    const [abo, setAbo] = useState(null)
    const [accessToken, setAccessToken] = useState(null);
    const [subscriptionID, setSubscriptionID] = useState(null)
    const [render, setRender] = useState(0)
    const [verein, setVerein] = useState(false)

    const rerender = (abo, subscriptionID) => {
      console.log("RERNELWKA")
      setRender(render + 1)
      setAbo(abo)
      setSubscriptionID(subscriptionID)
      navigate('/user')
    }

    useEffect(() => {
        fetchAccessToken()
        
    },[])

    useEffect(() => {
      console.log("ACCESTOCKEN",accessToken)
      
  },[accessToken])

    function fetchAccessToken() {
        try {
          const clientId = 'AS_h_GF3u9gXBk9LLRm5KVsr10KTGBUIfT_llponRbYctfyF8EdDd6OnsvMZUCSjCy88G1fmcRZXRgYV';
          const clientSecret = '';
      
          const apiUrl = 'https://api-m.sandbox.paypal.com/v1/oauth2/token';
          const auth = 'Basic ' + btoa(`${clientId}:${clientSecret}`);
          const requestData = 'grant_type=client_credentials';
      
          const requestOptions = {
            method: 'POST',
            headers: {
              'Authorization': auth,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: requestData,
          };
      
          return fetch(apiUrl, requestOptions)
            .then((response) => response.json())
            .then((data) => {
                setAccessToken(data.access_token)
                //loadScript()
            })
            .catch((error) => {
              console.error('Error fetching access token:', error);
              throw error;
            });
        } catch (error) {
          console.error('Error fetching access token:', error);
          throw error;
        }
        
      }
      
    const loadScript = () => {
      const clientId = 'AS_h_GF3u9gXBk9LLRm5KVsr10KTGBUIfT_llponRbYctfyF8EdDd6OnsvMZUCSjCy88G1fmcRZXRgYV';
      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&vault=true&intent=subscription`;
      script.async = true;

      script.onload = () => {
        // Initialize PayPal button
        window.paypal.Buttons({
          createSubscription: function(data, actions) {
            return actions.subscription.create({
              'plan_id': 'P-01C20470NP9186607MURRBKI',
            });
          },
          onApprove: function(data, actions) {
            alert('You have successfully subscribed to ' + data.subscriptionID);
          },
        }).render('#paypal-button-container');
      };

      document.body.appendChild(script);
    }
    

    const paypalSubscribe = (data, actions,btn_id) => {
        console.log("Button",btn_id)
        return actions.subscription.create({
        'plan_id': btn_id,
        });
        };
        const paypalOnError = (err) => {
        console.log("Error",err)
        }
        const paypalOnApprove = (data, detail,aboP) => {
        // call the backend api to store transaction details
        console.log("Payapl approved",data)
        
        //updateAbo(aboP, data.subscriptionID)
        };

    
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
            console.log("EMAIL")
            fetch(`http://localhost:3001/api/getlokal?email=${email}`)
            .then((response) => {
                if (!response.ok) {
                    
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((data) => {
            
                if(data && data.length > 0)
                {
                    setAbo(data[0].Abo)
                    setSubscriptionID(data[0].SubscriptionID)
                    if(!data[0].ID || data[0].ID.length == 0)
                    {
                      setVerein(true)
                    }

                    console.log("start", abo, subscriptionID)
                }

            })
            .catch((error) => {
                console.error(error);
            });
        }
        
    },[email])
    


    

    const changeAbo = async (selabo) => {

      var planId = null
      var planIdNew = null
      var valNew = null
      if(selabo == "STANDARD")
      {
        planId = "P-3ES34103YT223974EMURRBWQ"
        planIdNew = "P-01C20470NP9186607MURRBKI"
        valNew = "14.90"
      }
      else if(selabo == "PREMIUM")
      {
        planId = "P-01C20470NP9186607MURRBKI"
        planIdNew = "P-3ES34103YT223974EMURRBWQ"
        valNew = "19.90"
      }
      
      try {
        const response = await fetch(`https://api-m.sandbox.paypal.com/v1/billing/subscriptions/${subscriptionID}/cancel`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization' : `Bearer ${accessToken}`
          },
          body: JSON.stringify({
            reason: 'Customer-requested pause'
          })
        });

        if (!response.ok) {
          throw new Error('Failed to suspend subscription');
          
        }

        const data = await response.json();
        console.log('Subscription suspended:', data);
        // Perform further actions with the data if needed
      } catch (error) {
        console.error('Error suspending subscription:', error);
        // Handle errors or display a message to the user
        //Somehow even though an error occurs the subscription is suspended so proceed here 
        try {
          const currentDate = new Date();
          const currentISOString = currentDate.toISOString();
          const response = await fetch('https://api-m.sandbox.paypal.com/v1/billing/subscriptions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify({
              plan_id: planIdNew
              
            })
          });
  
          if (!response.ok) {
            throw new Error('Failed to create subscription');
          }
  
          const data = await response.json();
          console.log('Subscription created:', data);
          // Perform further actions with the data if needed
        } catch (error) {
          console.error('Error creating subscription:', error);
          // Handle errors or display a message to the user
        }

      }

      
      if(abo == "BASIC")
      {
        return
      }
      else {
        return //TODO
      }
      console.log("HERERE")


      
     /* fetch('https://api-m.sandbox.paypal.com/v1/billing/subscriptions/' + subscriptionID, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify([ { "op": "replace", "path": "/plan/billing_cycles/@sequence==1/pricing_scheme/fixed_price", "value": { "currency_code": "USD", "value": "50.00" } } ])
      }).then((response) => {
        if (!response.ok) {
          console.log("error2", response)
          throw new Error('Network response was not ok');
          
        }
        return response.json();
      })
      .then((data) => {
        // Handle the response as needed
        console.log('Subscription plan updated:', data);
      })
      .catch((error) => {
        console.error('Error updating subscription plan:', error);
      });
        
        */
        
      console.log("startchange",abo,subscriptionID)
      try {
       
        
        const apiUrl = 'https://api-m.sandbox.paypal.com/v1/billing/subscriptions/'+ subscriptionID +'/revise';
  
        const requestOptions = {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            plan_id: planIdNew,
          }),
        };

        console.log("REGQUESt", apiUrl, requestOptions)
  
        const apiResponse = await fetch(apiUrl, requestOptions);
        const apiData = await apiResponse.json();
  
        // Handle the PayPal API response as needed
        console.log('PayPal API Response:', apiData);
        //updateAbo(abo, subscriptionID)
        console.log(JSON.stringify(apiData, null, 2));
        var editLink = null;
        /*
        for(const link of apiData.links)
        {
          if(link.rel === "edit")
          {
            editLink = link.href
            break
          }
        }

        if(editLink)
        {
          const changes = {
            plan_id: planIdNew, // Replace with the new plan ID
          };

          const requestOptionsEdit = {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${accessToken}`, // Replace with your PayPal access token
            },
            body: JSON.stringify(changes),
            
          };

          fetch(editLink, requestOptionsEdit)
            .then((response) => {
              if (!response.ok) {
                console.log("error2", requestOptionsEdit)
                throw new Error('Network response was not ok');
                
              }
              return response.json();
            })
            .then((data) => {
              // Handle the response as needed
              console.log('Subscription plan updated:', data);
            })
            .catch((error) => {
              console.error('Error updating subscription plan:', error);
            });
        }
      */

      } catch (error) {
        console.error('Error:', error.message);
      }
    };

    

    return (
        <div className="prices">
          {verein && <h1>Als Verein stellen wir dir unseren Service kostenlos zur Verfügung!</h1>}
            {!verein && <div className="price">
              
                <h2>BASIC</h2>
                <h1>0€/Monat</h1>
                <p>•1 Stempelkarte</p>
                {email && subscriptionID && abo && abo == "BASIC" && <div className="setAbo"><h2>Aktiv bis: {formatDate(subscriptionID)} </h2></div>}
                {email && !subscriptionID && abo && abo == "BASIC" && <div className="expiredAbo"><h2>Probeabo vorbei </h2></div>}
                {!email &&<Link to="/register">Registrieren</Link>}
            </div>}
            {!verein &&<div className="price">
                <h2>STANDARD</h2>
                <h1>14,90€/Monat</h1>
                <p>•unbegrenzt viele Stempelkarten</p>
                {email && abo && abo == "STANDARD" && <div className="setAbo"><h2>Aktiv</h2></div>}
                
                
              
                <React.Fragment>
                {email && abo && abo != "STANDARD" && <PayPalButton abo="STANDARD" subscriptionPlan="P-01C20470NP9186607MURRBKI" email={email} rerender={rerender} 
                currentAbo={abo} oldSubscriptionID={subscriptionID}></PayPalButton>}
                </React.Fragment>
                {!email &&<Link to="/register">Registrieren</Link>}
               
            </div>}
            {!verein &&<div className="price">
                <h2>PREMIUM</h2>
                <h1>19,90€/Monat</h1>
                <p>•unbegrenzt viele Stempelkarten<br/>
                •2 NFC Stempel</p>
                {email && abo && abo == "PREMIUM" && <div className="setAbo"><h2>Aktiv</h2></div>}
                
               
                
                <React.Fragment>
                {email && abo && abo != "PREMIUM" && <PayPalButton abo="PREMIUM" subscriptionPlan="P-3ES34103YT223974EMURRBWQ" email={email} rerender={rerender} 
                currentAbo={abo} oldSubscriptionID={subscriptionID}></PayPalButton>}
                </React.Fragment>
                {!email &&<Link to="/register">Registrieren</Link>}
                
            </div>}
        </div>
    )
}

export default Price;