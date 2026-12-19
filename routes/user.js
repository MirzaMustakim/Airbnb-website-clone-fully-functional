const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const {saveRedirectUrl} = require('../appMiddleware.js');
// signup GET route
router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");
});
router.post("/signup", wrapAsync(async (req, res, next) => {
 try{
    let { username, email, password } = req.body;

    const newUser = new User({
        email,
        username,
    });

    const registeredUser = await User.register(newUser, password);

    console.log(registeredUser);

    req.login(registeredUser, (err) => {
        if (err) {
            return next(err);  
        }

        req.flash("success", "Welcome to Wanderlust");
        res.redirect("/listings");
    });

 }
 catch(e){
    req.flash("error", e.message);
    res.redirect("/signup");
 }
}));

router.get('/login', (req , res) =>{
       res.render('users/login.ejs');
});

// here we have for logged in 
router.post('/login', saveRedirectUrl,
passport.authenticate('local', {failureRedirect:"/login", failureFlash:true}), 
async (req, res) => { // here we have to check
              req.flash('success', "Welcome back to Wanderlust! you are logged in!");
              let redirectUrl = res.locals.redirectUrl || '/listings';
              res.redirect(redirectUrl);
});

// Here we have for logout
router.get('/logout', (req , res, next)=>{
          req.logOut((err)=>{
                 if(err){
                      return next(err);
                 }
                 req.flash('success' , "You are logged out!");
                 res.redirect('/listings');
          })
})


module.exports = router;