const Joi = require('joi');

// this is validation schema for my listing schema 
module.exports.listingSchema = Joi.object({
       listing : Joi.object({
              title : Joi.string().required(),
             description :  Joi.string().required(),
             location :  Joi.string().required(),
                price :  Joi.number().required().min(0),
                country : Joi.string().required(),
               image: Joi.object({
  url: Joi.string().allow("", null)
})
       }).required()         
});

// this is  validation schema for my review schema
module.exports.reviewSchema = Joi.object({
        review : Joi.object({
          rating : Joi.number().required().min(1).max(5),
          comment : Joi.string().required(), 
        }).required(),
})