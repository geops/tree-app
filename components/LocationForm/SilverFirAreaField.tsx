import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import useStore from "@/store";
import { getTypeOptions } from "@/utils/getTypeOptions";

import Dropdown from "../ui/Dropdown";
import Input from "../ui/Input";

import type { SilverFirArea, SilverFirAreaCode } from "@geops/tree-lib/types";

import type { TreeAppLanguage } from "@/i18n/i18next";

import type { DropdownOption } from "../ui/Dropdown";

function SilverFirAreaField() {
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

  const options = useMemo(() => {
    if (projectionMode === "m" || !opts?.silverFirArea?.length) {
      return [];
    }
    return getTypeOptions<SilverFirArea, DropdownOption>({
      codes: opts.silverFirArea,
      columns: ["code", i18n.language],
      mapOption: (sfa) => {
        return {
          label: sfa[i18n.language as TreeAppLanguage],
          value: sfa.code,
        };
      },
      treeClient,
      type: "silverfirarea",
    });
  }, [opts?.silverFirArea, i18n.language, treeClient, projectionMode]);

  if (projectionMode === "m") {
    return (
      <Input
        className="opacity-50"
        disabled
        label={t("silverFirArea.label")}
        value={
          location.silverFirArea
            ? treeClient.getTypes<Record<TreeAppLanguage, string>>(
                "silverfirarea",
                [i18n.language],
                {
                  code: `= '${location.silverFirArea}'`,
                },
              )?.[0]?.[i18n.language as TreeAppLanguage]
            : "-"
        }
      />
    );
  }

  if (!opts.silverFirArea?.length) {
    return null;
  }

  return (
    <Dropdown
      defaultValue={options.find((opt) => {
        return opt.value === location.silverFirArea;
      })}
      isClearable={formLocation.silverFirArea !== mapLocation.silverFirArea}
      label={t("silverFirArea.label")}
      onChange={(opt) => {
        setFormLocation({
          silverFirArea:
            ((opt as DropdownOption)?.value as SilverFirAreaCode) ?? "",
        });
      }}
      options={options}
    />
  );
}

export default SilverFirAreaField;
