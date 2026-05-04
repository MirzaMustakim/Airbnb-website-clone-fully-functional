// Basic data here 
const express = require('express');
const app = express();
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');
app.set('view engine', 'ejs');
app.set("views", path.join(__dirname, "views"));

 const sessionoptions = {
            secret : "Mysupersecretstring",
            resave : false,
            saveUninitialized : true,
};
app.use(session(sessionoptions));
 app.use(flash());


app.get('/register', (req , res) =>{
         let {name} = req.query;
         if(name === 'Anonomus'){
                req.flash("Error", "Some error is here");
         } else{
                  req.flash('Success' , 'User register Successfully');  // key and message 
        }    
        res.redirect('/hello');
});

app.get('/hello', (req , res) =>{
             res.locals.messages = req.flash("Success"); // here we have a key
            res.locals.error = req.flash("Error"); // here we have a key
        res.render('page.ejs', {name : req.session.name});
});





app.listen(3000, ()=>{
          console.log("Server is listening");
});