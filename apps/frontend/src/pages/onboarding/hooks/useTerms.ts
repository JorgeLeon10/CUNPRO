import { useEffect, useState } from "react";
const KEY = "cun.acceptedTerms";
export function useTerms() {
  const [show, setShow] = useState(false);
  const [checked, setChecked] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => { setAccepted(localStorage.getItem(KEY) === "true"); }, []);
  useEffect(() => { if (accepted) localStorage.setItem(KEY, "true"); }, [accepted]);

  return {
    show, setShow,
    checked, setChecked,
    accepted, accept: () => setAccepted(true),
  };
}
