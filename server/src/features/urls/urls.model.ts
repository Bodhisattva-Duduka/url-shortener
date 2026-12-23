import mongoose, { InferSchemaType, Schema } from 'mongoose'

const urlSchema = new Schema({
  originalUrl : {
    type : String,
    required : [true, "Original URl is required"],
    maxLength : [2048, "Maximum url length reached"],
  },
  shortenedURL : {
    type : String,
    unique: true,
    required : [true, "shortened URL is required"],
  },
  clicks : {
    type : Number,
    required : [true, "clicks are required"],
    min : 0,
    default : 0,
  },
  expiresAt : {
    type : Date,
    default : null,
  }
})

urlSchema.index(
  {expiresAt : 1},
  {expireAfterSeconds : 0}
)


export type URLData = InferSchemaType<typeof urlSchema>

export const URL = mongoose.model("Url", urlSchema);