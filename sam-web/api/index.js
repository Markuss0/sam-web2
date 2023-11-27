// server.js (Node.js server)
const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');

const app = express();
const cors = require('cors')

// Create a MySQL connection
const con = mysql.createConnection({
  host: "database-3.clkchychrc0v.eu-central-1.rds.amazonaws.com",
    user: "admin",
    password: "",
    database: "stempel_qard"
});

// Connect to the database
con.connect((err) => {
  if (err) throw err;
  console.log('Connected to MySQL database');
});

app.use(bodyParser.json());
app.use(cors())

app.post('/api/insertlokale', (req, res) => {
  console.log(req)
  const { lokalid,lokalname,costring,description,logo,pointsPerCent,facebook,instagram,email, lokaltype} = req.body;
  const sql = 'INSERT INTO Lokale (ID,Name,GPS,Beschreibung,LogoURL,PunktePerCent,Facebook,Instagram, Email, Abo, SubscriptionID, Lokaltyp) VALUES(?, ?, ?, ?, ?, ?, ?, ?,?, ?, ?, ?)';

  var date = new Date()
  var date2 = new Date(date.setMonth(date.getMonth() +1 ))
  console.log("date", date2)

  con.query(sql, [lokalid,lokalname,costring,description,logo,pointsPerCent,facebook,instagram,email, "BASIC", date2, lokaltype], (err, result) => {
    if (err) {
      console.error(err);
      res.status(500).json({ error: 'Error inserting data' });
    } else {
      console.log('1 record inserted');
      res.json({ message: 'Data inserted successfully' });
    }
  });
});
app.get("/api/getlokal/", (req,res)=>{
  const { email } = req.query;
  con.query("SELECT * FROM Lokale WHERE Email = ?",[email], (err,result)=>{
      if(err) {
      console.log(err)
      res.status(500).json({ error: 'Error fetching data' });
      } 
      res.json(result);
  });   });

  app.get("/api/getlokalbyname/", (req,res)=>{
    const { lokal } = req.query;
    con.query("SELECT * FROM Lokale WHERE Name = ?",[lokal], (err,result)=>{
        if(err) {
        console.log(err)
        res.status(500).json({ error: 'Error fetching data' });
        } 
        res.json(result);
    });   });
    app.get("/api/getlokalbyid/", (req,res)=>{
      const { id } = req.query;
      con.query("SELECT * FROM Lokale WHERE ID = ?",[id], (err,result)=>{
          if(err) {
          console.log(err)
          res.status(500).json({ error: 'Error fetching data' });
          } 
          res.json(result);
      });   });

  app.get("/api/getorder/", (req,res)=>{
    const { lokal } = req.query;
    con.query("SELECT * FROM Bestellungen WHERE Lokal = ?",[lokal], (err,result)=>{
        if(err) {
        console.log(err)
        res.status(500).json({ error: 'Error fetching data' });
        } 
        res.json(result);
    });   });

  app.get("/api/getstempel/", (req,res)=>{
    const { lokalname } = req.query;
    con.query("SELECT * FROM Stempel WHERE Lokal = ?",[lokalname], (err,result)=>{
        if(err) {
        console.log(err)
        res.status(500).json({ error: 'Error fetching data' });
        } 
        res.json(result);
    });   });

  app.get("/api/getnfcstempel/", (req,res)=>{
    const { lokalname } = req.query;
    con.query("SELECT * FROM NFCStempel WHERE Lokal = ?",[lokalname], (err,result)=>{
        if(err) {
        console.log(err)
        res.status(500).json({ error: 'Error fetching data' });
        } 
        res.json(result);
    });   });
  app.get("/api/getstempelbyid/", (req,res)=>{
      const { id } = req.query;
      con.query("SELECT * FROM Stempel WHERE ID = ?",[id], (err,result)=>{
          if(err) {
          console.log(err)
          res.status(500).json({ error: 'Error fetching data' });
          } 
          res.json(result);
      });   });
  app.get("/api/getnfcstempelbyid/", (req,res)=>{
    const { id } = req.query;
    con.query("SELECT * FROM NFCStempel WHERE ID = ?",[id], (err,result)=>{
        if(err) {
        console.log(err)
        res.status(500).json({ error: 'Error fetching data' });
        } 
        res.json(result);
    });   });

    app.delete('/api/deletestempel/:id', (req, res) => {


      var lokal, product
      const id = req.params.id;
      con.query("SELECT * FROM Stempel WHERE ID = ?",[id], (err,result)=>{
          if(err) {
          console.log(err)
          res.status(500).json({ error: 'Error fetching data' });
          }
          else
          {
            console.log("RESULT", result)
            lokal = result[0].Lokal
            product = result[0].ProduktID
            const sql = 'DELETE FROM Stempel WHERE ID = ?';
            
            con.query(sql, [id], (err, result) => {
              if (err) {
                console.error(err);
                res.status(500).json({ error: 'Error deleting data' });
              } else {
                con.query("DELETE FROM StempelStatistik WHERE ProduktID = ? AND Lokal = ?", [product, lokal], (err, result) => {
                  console.log("PP",product, lokal)
                  if (err) {
                    console.error(err);
                    res.status(500).json({error: 'Error deleting data'});
                  }
                  else {
                    console.log('Record deleted');
                     res.json({ message: 'Data deleted successfully' });
                  }
                });
              }
            });
          } 
          //res.json(result);
      });







      
      
    });

    app.post('/api/updatestempel/', (req, res) => {
      const { Lokal, ProduktID, Anzahl, HintergrundID, StempelID, Beschreibung, ID, oldProdct, Produkt} = req.body;
    
      // Replace 'YourTableName' and 'YourPrimaryKey' with your table name and primary key
      const sql = 'UPDATE Stempel SET ProduktID = ?, Anzahl = ?, HintergrundID = ?, StempelID = ?, Beschreibung = ?, ID = ?, Produkt = ? WHERE Lokal = ? AND ProduktID = ?';
      console.log(ID);
      // Replace 'your-primary-key-value' with the actual primary key value
      con.query(sql, [ProduktID, Anzahl, HintergrundID, StempelID, Beschreibung, ID, Produkt, Lokal, oldProdct], (err, result) => {
        if (err) {
          console.error(err);
          res.status(500).json({ success: false, message: 'Error updating data' });
        } else {
          
          res.json({ success: true, message: 'Data updated successfully' });
        }
      });
    });

    app.post('/api/updatenfcstempel/', (req, res) => {
      const { Lokal, ProduktID, Anzahl, HintergrundID, StempelID, Beschreibung, ID, oldProdct} = req.body;
    
      // Replace 'YourTableName' and 'YourPrimaryKey' with your table name and primary key
      const sql = 'UPDATE NFCStempel SET ProduktID = ?, Anzahl = ?, HintergrundID = ?, StempelID = ?, Beschreibung = ?, ID = ? WHERE Lokal = ? AND ProduktID = ?';
      console.log(ID);
      // Replace 'your-primary-key-value' with the actual primary key value
      con.query(sql, [ProduktID, Anzahl, HintergrundID, StempelID, Beschreibung, ID, Lokal, oldProdct], (err, result) => {
        if (err) {
          console.error(err);
          res.status(500).json({ success: false, message: 'Error updating data' });
        } else {
          
          res.json({ success: true, message: 'Data updated successfully' });
        }
      });
    });

    app.post('/api/updatesocials/', (req, res) => {
      const { ID, LogoURL, Facebook, Instagram, PunktePerCent, oldID} = req.body;
    
      // Replace 'YourTableName' and 'YourPrimaryKey' with your table name and primary key
      const sql = 'UPDATE Lokale SET ID = ?, LogoURL = ?, Facebook = ?, Instagram = ?, PunktePerCent = ? WHERE ID = ?';
      console.log(ID);
      // Replace 'your-primary-key-value' with the actual primary key value
      con.query(sql, [ID, LogoURL, Facebook, Instagram, PunktePerCent, oldID], (err, result) => {
        if (err) {
          console.error(err);
          res.status(500).json({ success: false, message: 'Error updating data' });
        } else {
          
          res.json({ success: true, message: 'Data updated successfully' });
        }
      });
    });

    app.post('/api/insertstempel', (req, res) => {
      const newItem = req.body;
    
      
      con.query('INSERT INTO Stempel SET ?', newItem, (err, result) => {

      let currentDate = new Date();

      // Extract the current month and year
      let currentMonth = currentDate.getMonth() + 1; // Months are zero-based, so add 1
      let currentYear = currentDate.getFullYear();

      // Format the result as "MM.YYYY"
      let formattedResultCurrent = `${currentMonth < 10 ? '0' : ''}${currentMonth}.${currentYear}`;
      if (err) {
        console.error(err)
        res.status(500).json({ error: 'Error inserting data' });
      } else {
          con.query('INSERT INTO StempelStatistik (ProduktID,Stempelkarten,Stempel,StempelkartenEingeloest,Lokal, Monat) VALUES(?, ?, ?, ?, ?, ?)', 
          [newItem.ProduktID,0,0,0,newItem.Lokal,formattedResultCurrent],(err, result) => {
          if (err) {
            console.error(err)
            res.status(500).json({ error: 'Error inserting data' });
          } else {
            res.json({ message: 'Data inserted successfully' });
          }
        }); 
      }
    });

    });

    

    app.post('/api/insertnfcstempel', (req, res) => {
      const newItem = req.body;
    
      
      con.query('INSERT INTO NFCStempel SET ?', newItem, (err, result) => {

        let currentDate = new Date();

        // Extract the current month and year
        let currentMonth = currentDate.getMonth() + 1; // Months are zero-based, so add 1
        let currentYear = currentDate.getFullYear();

        // Format the result as "MM.YYYY"
        let formattedResultCurrent = `${currentMonth < 10 ? '0' : ''}${currentMonth}.${currentYear}`;
          if (err) {
            console.error(err)
             res.status(500).json({ error: 'Error inserting data' });
          } else {
              con.query('INSERT INTO StempelStatistik (ProduktID,Stempelkarten,Stempel,StempelkartenEingeloest,Lokal, Monat) VALUES(?, ?, ?, ?, ?, ?)', 
              [newItem.ProduktID,0,0,0,newItem.Lokal,formattedResultCurrent],(err, result) => {
              if (err) {
                console.error(err)
                res.status(500).json({ error: 'Error inserting data' });
              } else {
                res.json({ message: 'Data inserted successfully' });
              }
           });
         }
    });
  });

    app.post('/api/getstatistics/', (req, res) => {
      const { Lokal, ProduktID} = req.body;
    
      // Replace 'YourTableName' and 'YourPrimaryKey' with your table name and primary key
      const sql = 'SELECT *  FROM StempelStatistik WHERE Lokal = ? AND ProduktID = ?';

      // Replace 'your-primary-key-value' with the actual primary key value
      con.query(sql, [Lokal, ProduktID], (err, result) => {
        if(err) {
          console.log(err)
          res.status(500).json({ error: 'Error fetching data' });
          } 
          res.json(result);
      });   
    });

    app.post('/api/insertorder', (req, res) => {
      const newItem = req.body;
    
      
      con.query('INSERT INTO Bestellungen SET ?', newItem, (err, result) => {
          if (err) {
            console.error(err)
             res.status(500).json({ error: 'Error inserting data' });
          } else {
             res.json({ message: 'Data inserted successfully' });
           }
         });
    });


    app.post('/api/updateabo/', (req, res) => {
      const { abo, subscriptionID, email} = req.body;
    
      // Replace 'YourTableName' and 'YourPrimaryKey' with your table name and primary key
      const sql = 'UPDATE Lokale SET Abo = ?, SubscriptionID = ? WHERE Email = ?';
      // Replace 'your-primary-key-value' with the actual primary key value
      con.query(sql, [abo, subscriptionID, email], (err, result) => {
        if (err) {
          console.error(err);
          res.status(500).json({ success: false, message: 'Error updating data' });
        } else {
          
          res.json({ success: true, message: 'Data updated successfully' });
        }
      });
    });

// Listen on a port
const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});