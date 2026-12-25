import generateCode from "./generate-short-code.js"

const BASEURL = process.env.CLIENT_URL

function generateShortenedURL(code?: string) : string {
  return `${BASEURL}/${code ?? generateCode()}`
}


export default generateShortenedURL;
