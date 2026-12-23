import { URL } from "./urls.model";
import { AppError } from "../../utils/AppError";
import { OriginalURL, UrlInput } from "./urls.types";

const getOriginalURL = async (url : UrlInput):Promise<OriginalURL | null> => {
  
  const data = await URL.findOne({shortenedURL : url.id});

  if(!data){
    throw new AppError("Url not found", 404);
  }

  return data.originalUrl;
}




export const URLServices = {
  getOriginalURL
}