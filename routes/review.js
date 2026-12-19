const express = require("express"); // from here we required our express
const router = express.Router({ mergeParams: true });
const Review = require("../models/review.js"); // here we access the review models
const wrapAsync = require("../utils/wrapAsync");
const Listing = require("../models/listing.js"); // yaha se mere collection
const ExpressError = require("../utils/ExpressErrors.js"); // here we have ExpressError class
const {
  validateReviews,
  isLoggedIn,
  isReviewAuthor,
} = require("../appMiddleware.js");

// here we gets the reviews
router.post(
  "/",
  isLoggedIn,
  validateReviews,
  wrapAsync(async (req, res) => {
    let { id } = req.params; // yaha se listing ki id uthaya
    let listing = await Listing.findById(id).populate("reviews"); // yaha se listing ko find kiya
    let newReview = new Review(req.body.review); // req ke body ka data Review model may chala gaya
    newReview.author = req.user._id;
    listing.reviews.push(newReview);
    await newReview.save(); // database se saved
    await listing.save(); // database se saved
    req.flash("success", "New review is created"); // this is for my review
    res.redirect(`/listings/${listing._id}`);
  }),
);

router.delete(
  "/:reviewId",
  isLoggedIn,
  isReviewAuthor,
  wrapAsync(async (req, res) => {
    let { id, reviewId } = req.params;

    await Listing.findByIdAndUpdate(id, {
      $pull: { reviews: reviewId },
    });

    await Review.findByIdAndDelete(reviewId);

    req.flash("success", "Review Deleted");
    res.redirect(`/listings/${id}`);
  }),
);
// at last we expost
module.exports = router;
