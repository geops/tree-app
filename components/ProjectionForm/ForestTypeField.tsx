import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import useStore from "@/store";
import { getTypeOptions } from "@/utils/getTypeOptions";

import Dropdown, {
  DROPDOWN_CLASSNAMES,
  getDropdownClassNames,
} from "../ui/Dropdown";
import InfoButton from "../ui/InfoButton";

import type { ForestType } from "@geops/tree-lib/types";

import type { TreeAppLanguage } from "@/i18n/i18next";

import type { DropdownOption, DropdownProps } from "../ui/Dropdown";

interface FtfProps extends DropdownProps<DropdownOption> {
  isTransition?: boolean;
}

function ForestTypeField({ isTransition = false, ...props }: FtfProps) {
  const treeClient = useStore((state) => {
    return state.treeClient;
  });
  const location = useStore((state) => {
    return state.location;
  });
  const mapLocation = useStore((state) => {
    return state.mapLocation;
  });
  const setFormLocation = useStore((state) => {
    return state.setFormLocation;
  });
  const setForestTypeDescription = useStore((state) => {
    return state.setForestTypeDescription;
  });
  const { i18n, t } = useTranslation();
  const { options: ftOpts } = useStore((state) => {
    return state.projectionMode === "m"
      ? state.projectionResult?.extreme
      : state.projectionResult.form;
  });

  const forestTypeOptions = useMemo(() => {
    return isTransition
      ? (ftOpts?.transitionForestType ?? ftOpts?.forestType)
      : ftOpts?.forestType;
  }, [ftOpts, isTransition]);

  const options = useMemo(() => {
    return getTypeOptions<ForestType, DropdownOption>({
      codes: forestTypeOptions ?? [],
      columns: ["code", i18n.language],
      mapOption: (ft) => {
        return {
          label: (
            <div className="grid grid-cols-[min-content,20px,auto] items-center">
              <span className="text-center">{ft.code}</span>
              <span className="text-center">-</span>
              <span className="text-left">
                {ft[i18n.language as TreeAppLanguage]}
              </span>
            </div>
          ),
          value: ft.code,
        };
      },
      treeClient,
      type: "foresttype",
    });
  }, [forestTypeOptions, treeClient, i18n.language]);

  if (!forestTypeOptions?.length) {
    return null;
  }

  return (
    <Dropdown
      classNames={{
        ...getDropdownClassNames(),
        control: (state) => {
          return `${DROPDOWN_CLASSNAMES.control(state)} text-xl font-bold py-3 pl-3`;
        },
        menu: (state) => {
          return `${DROPDOWN_CLASSNAMES.menu(state)} text-lg`;
        },
      }}
      component="combobox"
      formatOptionLabel={(opt, { context }) => {
        return context === "menu" ? (
          <div className="grid grid-cols-[40px,auto] items-center">
            <InfoButton
              circle={false}
              className="h-8 w-8 rounded bg-primary-500 text-white hover:bg-primary-200 hover:text-white"
              onClick={(event) => {
                event.stopPropagation();
                setForestTypeDescription(opt.value);
              }}
            />
            {opt.label}
          </div>
        ) : (
          opt.label
        );
      }}
      isClearable
      label={t("forestType.label")}
      onChange={(opt) => {
        setFormLocation(
          {
            forestType: (opt as DropdownOption)?.value ?? "",
          },
          mapLocation.forestType ? "f" : undefined,
        );
      }}
      options={options}
      value={
        options.find((opt) => {
          const compareVal = isTransition
            ? location.transitionForestType
            : location.forestType;
          return opt.value === compareVal;
        }) ?? null
      }
      {...props}
    />
  );
}

export default ForestTypeField;
