import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import useStore from "@/store";
import getForestTypePdfUrl from "@/utils/getForestTypesPdfUrl";
import useHasPdf from "@/utils/hooks/useHasPdf";

import AgForestTypeDescription from "./ag";
import BlForestTypeDescription from "./bl";
import ChForestTypesDescription from "./ch";
import LuForestTypeDescription from "./lu";
import SoForestTypeDescription from "./so";

function useShowForestTypeDescription(code: string, activeProfile: string) {
  const hasPdf = useHasPdf(code && getForestTypePdfUrl(code), ["so"]);

  const showForestTypeDescription = useMemo(() => {
    return activeProfile === "so" ? hasPdf : !!code;
  }, [code, activeProfile, hasPdf]);
  return showForestTypeDescription;
}

function ForestTypeDescription() {
  const activeProfile = useStore((state) => {
    return state.activeProfile;
  });
  const code = useStore((state) => {
    return state.forestTypeDescription;
  });
  const { t } = useTranslation();
  const showForestTypeDescription = useShowForestTypeDescription(
    code!,
    activeProfile,
  );

  if (!code) {
    return null;
  }

  return showForestTypeDescription ? (
    <>
      {activeProfile === "ag" && <AgForestTypeDescription code={code} />}
      {activeProfile === "ch" && <ChForestTypesDescription code={code} />}
      {activeProfile === "lu" && <LuForestTypeDescription code={code} />}
      {activeProfile === "bl" && <BlForestTypeDescription code={code} />}
      {activeProfile === "so" && <SoForestTypeDescription code={code} />}
      {activeProfile === "vd" && (
        <span className="py-2">{t("forestTypeModal.noDataMessage")}</span>
      )}
    </>
  ) : (
    t("forestTypeModal.noDataMessage")
  );
}

export default ForestTypeDescription;
