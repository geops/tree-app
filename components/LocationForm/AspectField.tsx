import useStore from "@/store";

import useTranslatedOptions from "../../utils/hooks/useTranslatedOptions";
import Dropdown from "../ui/Dropdown";

import type { DropdownOption } from "../ui/Dropdown";

function AspectField() {
  const setFormLocation = useStore((state) => {
    return state.setFormLocation;
  });
  const formLocation = useStore((state) => {
    return state.formLocation;
  });
  const options = useTranslatedOptions("aspect");

  return (
    <>
      <Dropdown
        component="combobox"
        isMulti
        onChange={(vals) => {
          const aspects = (vals as DropdownOption[])?.map((opt) => {
            return opt.value;
          });
          setFormLocation({
            aspects: aspects?.length ? aspects : undefined,
          });
        }}
        options={options}
        value={options.filter((opt) => {
          return formLocation?.aspects?.includes(opt.value);
        })}
      />
    </>
  );
}

export default AspectField;
