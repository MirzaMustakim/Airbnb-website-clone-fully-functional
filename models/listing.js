
const mongoose = require('mongoose');
const Review = require('./review.js');
const Schema = mongoose.Schema;
const listingSchema = new Schema({   // ye collection ka schema hai 
       title :{
          type : String,
           require : true,
       },
        description:{
              type: String,
        },
      
        image: {
  url: {
    type: String,
    default: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=60",
    set: (v) => v === "" ? undefined : v
  }
}
   ,
        price : Number,
        location : String,
        country: String,
        reviews:[
            {
                 type : Schema.Types.ObjectId,  // here we used populate to show all this things 
                 ref : "Review", // from here we take our referance model
            }
        ],
        owner:{
           type : Schema.Types.ObjectId,
            ref: "User",
        },
});

listingSchema.post('findOneAndDelete', async (listing) => {   // here we 
      if(listing){
  await Review.deleteMany({_id : {$in : listing.reviews}});
      }
});

const Listing = mongoose.model("Listing", listingSchema);  // ye model hai matlab collection ka name 
module.exports = Listing; // yaha se export kiya 