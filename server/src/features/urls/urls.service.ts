import { URL } from "./urls.model";
import { AppError } from "../../utils/AppError";
import {
  CreateUrl,
  OriginalURLOutput,
  ShortenedUrlInput,
  ShortenedUrlOutput,
} from "./urls.types";
import generateCode from "../../utils/generate-short-code";

const getOriginalURL = async (
  url: ShortenedUrlInput,
): Promise<OriginalURLOutput | null> => {
  const data = await URL.findOneAndUpdate({ shortenedURL: url.id },
    {
      $inc: {
        clicks: 1,
      },
    },
    { runValidators: true }
  );

  if (!data) {
    throw new AppError("Url not found", 404);
  }

  return data.originalUrl;
};

const createShortenedURL = async (
  data: CreateUrl
): Promise<ShortenedUrlOutput | null> => {


  // duration handling

  let duration : number | null = null;


  if(data.expiresAt === "30min"){
    duration = 30 * 60 * 1000;
  } else if(data.expiresAt === "4hr"){
    duration = 4 * 60 * 60 * 1000;
  } else if(data.expiresAt === "24hr"){
    duration = 24 * 60 * 60 * 1000;
  } else if(data.expiresAt === "7d"){
    duration = 7 * 24 * 60 * 60 * 1000;
  } else {
    duration = null;
  }

  // custom code handling

  if(data.customCode){
    
  } else {

  }

};




// export const URLServices = {
//   getOriginalURL
// }
