import { URL } from "./urls.model.js";
import { AppError } from "../../utils/AppError.js";
import {
  CreateUrl,
  OriginalURLOutput,
  ShortenedUrlInput,
  ShortenedUrlOutput,
} from "./urls.types.js";
import generateShortenedURL from "../../utils/construct-url.js";
import isShortCodeDuplicateError from "../../utils/isDuplicateError.js";

const BASEURl = process.env.CLIENT_URL

export const getOriginalURL = async (
  url: ShortenedUrlInput,
): Promise<OriginalURLOutput> => {
  const data = await URL.findOneAndUpdate({ shortenedURL: `${BASEURl}/${url.id}`},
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



export const createShortenedURL = async (
  data: CreateUrl
): Promise<ShortenedUrlOutput> => {


  // duration handling

  let expiresAt: Date | undefined;

  if (data.expiresAt === "30min") {
    expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  } else if (data.expiresAt === "4hr") {
    expiresAt = new Date(Date.now() + 4 * 60 * 60 * 1000);
  } else if (data.expiresAt === "24hr") {
    expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  } else if (data.expiresAt === "7d") {
    expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }

  // custom code handling

  if(data.customCode){
    const code = generateShortenedURL(data.customCode)
    
    const document = await URL.create({
      originalUrl : data.originalUrl,
      shortenedURL : code,
      clicks : 0,
      ...(expiresAt && { expiresAt }),
    })

    const shortCode = document.shortenedURL

    return shortCode;

  } else {

    // retry handling
    const MAX_TRIES = 4;

    for(let i = 0; i<MAX_TRIES; i++){

      try {

        const code = generateShortenedURL();

        const document = await URL.create({
          originalUrl : data.originalUrl,
          shortenedURL : code,
          clicks : 0,
          ...(expiresAt && { expiresAt }),
        })

        const shortCode = document.shortenedURL

        return shortCode;

      } catch (error) {
        if(isShortCodeDuplicateError(error)){
          continue;
        }

        throw error;
      }
    }

    throw new Error("SHORT CODE GENERATION EXHAUSTED")

  }

};

export const URLServices = {
  getOriginalURL,
  createShortenedURL
}
