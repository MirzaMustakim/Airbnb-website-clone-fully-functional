const mongoose = require('mongoose');
const Schema = mongoose.Schema;
// here we have Schema 
const reviewSchema = new Schema({
     rating : {
            type : Number,
            min : 1,
            max : 5,
     },
     comment:{
            type : String,
     },
     created_at : {
          type : Date,
          default : Date.now,   // by default currect time 
     },
     author:{
          type:Schema.Types.ObjectId, // here we takes the auther from user schema 
          ref:'User',
     }
});

// Here we have to created the model 

const Review = mongoose.model("Review" , reviewSchema);  // here we have model 

module.exports = Review;