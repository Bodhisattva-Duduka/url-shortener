import generateCode from "./generate-short-code.js"

export const getClientBaseURL = (): string => {
  const baseURL = process.env.CLIENT_URL?.trim().replace(/\/+$/, "");

  if (!baseURL) {
    throw new Error("CLIENT_URL is missing");
  }

  return baseURL;
};

function generateShortenedURL(code?: string) : string {
  return `${getClientBaseURL()}/${code ?? generateCode()}`
}


export default generateShortenedURL;
