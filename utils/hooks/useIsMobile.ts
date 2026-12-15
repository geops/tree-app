import { useEffect, useState } from "react";

import getIsSSR from "@/utils/getIsSSR";

function useIsMobile(width = 768): boolean {
  const isSsr = getIsSSR();
  const getMobile = () => {
    return !isSsr ? window.innerWidth < width : false;
  };
  const [isMobile, setIsMobile] = useState(getMobile());

  useEffect(() => {
    if (isSsr) {
      return;
    }
    const handleResize = () => {
      return setIsMobile(getMobile());
    };
    window.addEventListener("resize", handleResize);
    return () => {
      return window.removeEventListener("resize", handleResize);
    };
  });

  return isMobile;
}

export default useIsMobile;
