import { useEffect, useState } from "react";

// Same width as the phone rules in styles/global.css.
const query = "(max-width: 700px)";

export default function useIsPhone() {
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setIsPhone(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isPhone;
}
