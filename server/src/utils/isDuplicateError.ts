function isShortCodeDuplicateError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const mongoError = error as {
    code?: number;
    keyPattern?: Record<string, number>;
    keyValue?: Record<string, unknown>;
  };

  if (mongoError.code !== 11000) {
    return false;
  }

  // The unique field in urls.model.ts is `shortenedURL`.
  return (
    mongoError.keyPattern?.shortenedURL === 1 ||
    Object.hasOwn(mongoError.keyValue ?? {}, "shortenedURL")
  );
}

export default isShortCodeDuplicateError;
