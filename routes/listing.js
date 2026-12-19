const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const { listingSchema, reviewSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressErrors.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing } = require("../appMiddleware");
// Multer (for file upload - will use later in POST/PUT)
const multer = require("multer");
const { storage } = require("../cloudconfig.js");
const upload = multer({ storage });

// 🔹 Show all listings
router.get(
  "/",
  wrapAsync(async (req, res) => {
    let alllistings = await Listing.find({});
    res.render("listings/index", { alllistings });
  }),
);

// 🔹 Create new listing form
router.get("/new", isLoggedIn, (req, res) => {
  res.render("listings/new.ejs");
});

// 🔹 Show particular listing
router.get(
  "/:id",
  wrapAsync(async (req, res) => {
    let { id } = req.params;

    let listing = await Listing.findById(id)
      .populate({ path: "reviews", populate: { path: "author" } })
      .populate("owner");

    if (!listing) {
      req.flash("error", "Listing you requested does not exist");
      return res.redirect("/listings"); // ✅ FIXED
    }

    res.render("listings/show.ejs", { listing });
  }),
);

// 🔹 Edit form
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);

    if (!listing) {
      req.flash("error", "Listing does not exist");
      return res.redirect("/listings");
    }

    res.render("listings/edit.ejs", { listing });
  }),
);

router.post(
  "/",
  isLoggedIn,
  upload.single("listing[image]"), // 🔥 IMPORTANT
  validateListing,
  wrapAsync(async (req, res) => {
    const newListing = new Listing(req.body.listing);

    // 🔥 FIX: Save uploaded image
    if (req.file) {
      newListing.image = {
        url: req.file.path,
        filename: req.file.filename,
      };
    }

    newListing.owner = req.user._id;

    await newListing.save();

    req.flash("success", "New Listing created");
    res.redirect("/listings");
  }),
);

// 🔹 Update listing
router.put(
  "/:id",
  isLoggedIn,
  isOwner,
  validateListing,
  wrapAsync(async (req, res) => {
    if (!req.body.listing) {
      throw new ExpressError(400, "Send valid data for listing");
    }
    let { id } = req.params;
    await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    req.flash("success", "Listing updated");
    res.redirect(`/listings/${id}`);
  }),
);

// 🔹 Delete listing
router.delete(
  "/:id",
  isLoggedIn,
  isOwner,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted");
    res.redirect("/listings");
  }),
);

module.exports = router;
