import { useTranslation } from "react-i18next";

import useStore from "@/store";
import capitalize from "@/utils/capitalize";

import useTranslatedOptions, {
  translationOptions,
} from "../../utils/hooks/useTranslatedOptions";
import Dropdown from "../ui/Dropdown";

import type { DropdownOption } from "../ui/Dropdown";

function GeomorphReliefField() {
  const { t } = useTranslation();
  const setFormLocation = useStore((state) => {
    return state.setFormLocation;
  });
  const formLocation = useStore((state) => {
    return state.formLocation;
  });
  const optionsGeomorphology = useTranslatedOptions("geomorphology");
  const optionsReliefType = useTranslatedOptions("reliefType");

  return (
    <>
      <Dropdown
        component="combobox"
        isMulti
        label={t("forestType.geomorphology.label")}
        onChange={(opts) => {
          const newValues = translationOptions.geomorphology.reduce(
            (vals, key: string) => {
              return {
                ...vals,
                [`geomorphology${capitalize(key)}`]: (
                  opts as DropdownOption[]
                )?.some((opt) => {
                  return opt.value === key;
                }),
              };
            },
            {},
          );
          setFormLocation({
            ...newValues,
          });
        }}
        options={optionsGeomorphology}
        value={optionsGeomorphology.filter((opt) => {
          return formLocation[
            `geomorphology${capitalize(opt.value)}` as keyof typeof formLocation
          ];
        })}
      />
      <br />
      <Dropdown
        component="combobox"
        isMulti
        label={t("forestType.reliefType.label")}
        onChange={(opts) => {
          const newValues = translationOptions.reliefType.reduce(
            (vals, key: string) => {
              return {
                ...vals,
                [`reliefType${capitalize(key)}`]: (
                  opts as DropdownOption[]
                )?.some((opt) => {
                  return opt.value === key;
                }),
              };
            },
            {},
          );
          setFormLocation({
            ...newValues,
          });
        }}
        options={optionsReliefType}
        value={optionsReliefType.filter((opt) => {
          return formLocation[
            `reliefType${capitalize(opt.value)}` as keyof typeof formLocation
          ];
        })}
      />
    </>
  );
}

export default GeomorphReliefField;
