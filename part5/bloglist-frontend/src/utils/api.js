export const LOGGED_IN_LOCAL_STORAGE_KEY = "loggedInUser";

export const getAccessToken = () => {
  const authData = window.localStorage.getItem(LOGGED_IN_LOCAL_STORAGE_KEY);

  if (!authData) return null;

  try {
    return JSON.parse(authData).token;
  } catch (error) {
    console.error("[getAccessToken] error", error);
    return null;
  }
};
