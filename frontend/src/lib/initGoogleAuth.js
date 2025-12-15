export const initGoogleAuth = (onSuccess) => {
  if (!window.google) return "Google SDK not loaded";

  window.google.accounts.id.initialize({
    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    callback: onSuccess,
    ux_mode: "popup",
    auto_select: false,
  });

  return "Google initialized";
};
