import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import useStore from "@/store";

import ButtonGroup from "../ui/ButtonGroup";

import type { TranslatedTypeRecord } from "@geops/tree-lib/types";

import type { TreeAppLanguage } from "@/i18n/i18next";

import type { ButtonGroupItem } from "../ui/ButtonGroup";

function AdditionalField() {
  const { i18n, t } = useTranslation();
  const setFormLocation = useStore((state) => {
    return state.setFormLocation;
  });
  const formLocation = useStore((state) => {
    return state.formLocation;
  });
  const treeClient = useStore((state) => {
    return state.treeClient;
  });
  const { options } = useStore((state) => {
    return state.projectionMode === "m"
      ? state.projectionResult?.extreme
      : state.projectionResult.form;
  });

  const items: ButtonGroupItem[] = useMemo(() => {
    if (!options.additional?.length) {
      return [];
    }
    const additionalOpts = treeClient.getTypes<TranslatedTypeRecord>(
      "additional",
      ["code", i18n.language],
      {
        code: `IN (${options.additional
          .map((ft) => {
            return `'${ft}'`;
          })
          .join(", ")})`,
      },
      "ORDER BY code DESC",
    );

    return (
      additionalOpts.map((opt) => {
        return {
          active: formLocation?.additional
            ? formLocation?.additional === opt.code
            : opt.code === "unknown",
          label: opt[i18n.language as TreeAppLanguage],
          onClick: () => {
            return setFormLocation({ additional: opt.code });
          },
        };
      }) ?? []
    );
  }, [
    formLocation?.additional,
    i18n.language,
    options.additional,
    setFormLocation,
    treeClient,
  ]);

  if (items.length <= 1) {
    return null;
  }

  return <ButtonGroup items={items} label={t("additional.label")} />;
}

export default AdditionalField;
