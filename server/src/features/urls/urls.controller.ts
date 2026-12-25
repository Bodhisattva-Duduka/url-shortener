import { Request ,Response , NextFunction } from "express";
import { URLServices } from "./urls.service";



const getURL = async (
  req : Request,
  res : Response,
  next : NextFunction
) => {
  try {
    const url = await URLServices.getOriginalURL(res.locals.validated.params)

    res.status(302).redirect(url);
  } catch (error) {
    next(error)
  }
}


const createURL = async (
  req : Request,
  res : Response,
  next : NextFunction
) => {
  try {
    const shortCode = await URLServices.createShortenedURL(res.locals.validated.body)
  } catch (error) {
    next(error)
  }
}

export const URLController = {
  getURL, createURL
}