import { useEffect } from "react";

export function useSessionToken() {
  useEffect(() => {
    if (!localStorage.getItem("kavita_session_token")) {
      localStorage.setItem("kavita_session_token", crypto.randomUUID());
    }
  }, []);

  return localStorage.getItem("kavita_session_token") || "";
}

export function getSessionToken() {
  let token = localStorage.getItem("kavita_session_token");
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem("kavita_session_token", token);
  }
  return token;
}
