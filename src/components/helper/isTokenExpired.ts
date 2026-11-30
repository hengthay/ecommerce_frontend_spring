const getTokenExpiry = (token: string) => {
  try {
    // Get payload part
    const base64Payload = token.split(".")[1];

    const jsonString = atob(base64Payload);

    const payload = JSON.parse(jsonString);

    return payload.exp * 1000; // convert to milisecond
  } catch (error) {
    console.log(error);
    return null;
  }
}

const isTokenExpired = (token: string) => {
  const expiry = getTokenExpiry(token);

  if(!expiry) return true;

  return Date.now() >= expiry;
}

export { isTokenExpired }