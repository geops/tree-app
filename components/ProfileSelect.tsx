import { profiles } from "@geops/tree-lib";
import { useTranslation } from "react-i18next";

import useStore from "@/store";

import Dropdown from "./ui/Dropdown";

import type { TreeAppProfile } from "@/utils/types/definitions";

function ProfileSelect({
  className = "",
  portal = true,
}: {
  className?: string;
  portal?: boolean;
}) {
  const { t } = useTranslation();
  const activeProfile = useStore((state) => {
    return state.activeProfile;
  });
  const setActiveProfile = useStore((state) => {
    return state.setActiveProfile;
  });

  const options = profiles.map((profile) => {
    return {
      label: t(`profiles.${profile}`),
      value: profile as TreeAppProfile,
    };
  });

  return (
    <Dropdown
      className={`w-full min-w-40 rounded-lg bg-white ${className}`}
      label={t("app.profile")}
      menuPlacement="auto"
      menuPortalTarget={portal ? document.body : undefined}
      onChange={(val) => {
        return setActiveProfile((val as (typeof options)[number])?.value);
      }}
      options={options}
      value={options.find((opt) => {
        return opt.value === activeProfile;
      })}
    />
  );
}

export default ProfileSelect;
