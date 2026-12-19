// BASIC SETUP
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
app.use(express.urlencoded({ extended: true }));
// SESSION & FLASH
const session = require("express-session");
const flash = require("connect-flash");

// PASSPORT
const passport = require("passport");
const LocalStrategy = require("passport-local");

// MODELS
const User = require("./models/user");

// ROUTES
const userRouter = require("./routes/user");
const listingsRouter = require("./routes/listing");
const reviewsRouter = require("./routes/review");

// VIEW ENGINE
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

// MIDDLEWARE
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// DATABASE CONNECTION
async function main() {
  if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL is not set");
  }
  await mongoose.connect(process.env.MONGO_URL);
}

// SESSION CONFIG
const sessionSecret = process.env.SESSION_SECRET || process.env.SECRET;
if (!sessionSecret) {
  throw new Error("SESSION_SECRET or SECRET is not set");
}

const sessionOptions = {
  secret: sessionSecret,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

app.use(session(sessionOptions));
app.use(flash());

// PASSPORT SETUP
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// FLASH MESSAGE MIDDLEWARE
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// ROUTES
app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.get("/", (req, res) => res.redirect("/listings"));
app.use("/", userRouter);

// 404 HANDLER
app.use((req, res, next) => {
  const ExpressError = require("./utils/ExpressErrors");
  next(new ExpressError(404, "Page not found"));
});

// ERROR HANDLER
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  if (statusCode === 500) console.error(err);
  res.status(statusCode).render("listings/error.ejs", { err });
});

// SERVER
const port = Number(process.env.PORT) || 8091;

main()
  .then(() => {
    console.log("Connected to DB");
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Application startup failed:", err);
    process.exitCode = 1;
  });
