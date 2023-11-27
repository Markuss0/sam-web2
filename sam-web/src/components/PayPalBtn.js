import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js"
import React, {useState} from "react"

function PayPalButton({abo, subscriptionPlan, email, rerender, currentAbo, oldSubscriptionID}) {

  
  const createSubscription = (data,actions) => {
    


    return actions.subscription.create({
      plan_id: subscriptionPlan
    })
  }



  const onApprove = (data, detail) => {
    console.log("Payapl approved")
    updateAbo(abo, data.subscriptionID)
  }

  const onError = (data, actions) => {
    console.log("ERROR", data)
  }


  async function updateAbo(abo, subscriptionID) 
    {
        try {
          
            // Create a data object to send in the request body
      
            const response = await fetch(`http://localhost:3001/api/updateabo/`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({abo, subscriptionID, email}),
            });
      
            if (response.ok) {
              // Data updated successfully
              console.log(abo)
              
            } else {
              // Handle error case
              console.log('Error updating data');
            }
          } catch (error) {
            console.error(error);
            console.log('Error updating data');
          }
      console.log("CABO", currentAbo)
       if(currentAbo != "BASIC")
        {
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
                  
                  cancelSubscription(data.access_token)
                  rerender(abo, subscriptionID);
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
        rerender(abo, subscriptionID);
    }


  async function cancelSubscription(accessToken)
  {
    try {
      const response = await fetch(`https://api-m.sandbox.paypal.com/v1/billing/subscriptions/${oldSubscriptionID}/cancel`, {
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
    }
  }

  return (
    <React.Fragment>
      <PayPalScriptProvider
        options={{
          "clientId" : 'AS_h_GF3u9gXBk9LLRm5KVsr10KTGBUIfT_llponRbYctfyF8EdDd6OnsvMZUCSjCy88G1fmcRZXRgYV',
          intent: "subscription",
          vault : true,
        }}
        >
          <div>
            <PayPalButtons
            style={{layout: "vertical"}}
            createSubscription={createSubscription}
            onApprove={onApprove}
            onError={onError}
            />
          </div>
        </PayPalScriptProvider>

    </React.Fragment>
  )
}

export default PayPalButton;