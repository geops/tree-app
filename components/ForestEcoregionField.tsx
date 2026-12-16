import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import useStore from "@/store";
import { getTypeOptions } from "@/utils/getTypeOptions";

import Dropdown from "./ui/Dropdown";
import Input from "./ui/Input";

import type {
  ForestEcoregion,
  ForestEcoregionCode,
} from "@geops/tree-lib/types";

import type { TreeAppLanguage } from "@/i18n/i18next";

import type { DropdownOption } from "./ui/Dropdown";

function ForestEcoregionField() {
  const { i18n, t } = useTranslation();
  const { options: opts } = useStore((state) => {
    return state.locationResult;
  });
  const location = useStore((state) => {
    return state.location;
  });
  const setFormLocation = useStore((state) => {
    return state.setFormLocation;
  });
  const formLocation = useStore((state) => {
    return state.formLocation;
  });
  const mapLocation = useStore((state) => {
    return state.mapLocation;
  });
  const treeClient = useStore((state) => {
    return state.treeClient;
  });
  const projectionMode = useStore((state) => {
    return state.projectionMode;
  });
  const pathName = usePathname();

  const options = useMemo(() => {
    if (projectionMode === "m") {
      return [];
    }
    return getTypeOptions<ForestEcoregion, DropdownOption>({
      codes: opts?.forestEcoregion ?? [],
      columns: ["code", i18n.language],
      mapOption: (ecoRegion) => {
        return {
          label: ecoRegion[i18n.language as TreeAppLanguage],
          value: ecoRegion.code,
        };
      },
      treeClient,
      type: "forestecoregion",
    });
  }, [opts?.forestEcoregion, i18n.language, treeClient, projectionMode]);

  if (projectionMode === "m") {
    return /(\/|\/location)$/.test(pathName) ? (
      <Input
        className="opacity-50"
        disabled
        label={t("forestEcoregion.label")}
        value={
          location.forestEcoregion
            ? treeClient.getTypes<ForestEcoregion>(
                "forestecoregion",
                [i18n.language],
                {
                  code: `= '${location.forestEcoregion}'`,
                },
              )?.[0][i18n.language as TreeAppLanguage]
            : "-"
        }
      />
    ) : null;
  }

  if (!opts.forestEcoregion?.length) {
    return null;
  }

  return (
    <Dropdown
      isClearable={formLocation.forestEcoregion !== mapLocation.forestEcoregion}
      label={t("forestEcoregion.label")}
      onChange={(opt) => {
        setFormLocation({
          forestEcoregion:
            ((opt as DropdownOption)?.value as ForestEcoregionCode) ?? "",
        });
      }}
      options={options}
      value={
        options.find((opt) => {
          return opt.value === location.forestEcoregion;
        }) ?? null
      }
    />
  );
}

export default ForestEcoregionField;
