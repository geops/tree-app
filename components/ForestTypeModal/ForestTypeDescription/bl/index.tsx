import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";

import useStore from "@/store";

import HeaderButtons from "../HeaderButtons";

import AssociationsTab from "./AssociationsTab";
import LocationTab from "./LocationTab";

import type { BlForestType } from "@geops/tree-lib/types";

function ForestTypeDescription({ code }: { code: string }) {
  const { t } = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const treeClient = useStore((state) => {
    return state.treeClient;
  });

  const data = treeClient.getForestTypeByCode<BlForestType>(
    code,
    undefined,
    "bl",
  );
  if (!data) {
    return t("forestTypeModal.noDataMessage");
  }
  const categories = [
    {
      component: <LocationTab data={data} />,
      id: "forestType.label",
    },
    {
      component: (
        <AssociationsTab
          data={data}
          onForestTypeChange={() => {
            return setSelectedIndex(0);
          }}
        />
      ),
      id: "lu.forestType.associations",
    },
  ];

  return (
    <>
      <HeaderButtons data={data} />
      <hr />
      <TabGroup
        className="mt-4"
        onChange={setSelectedIndex}
        selectedIndex={selectedIndex}
      >
        <TabList>
          {categories.map(({ id }) => {
            return (
              <Tab as={Fragment} key={id}>
                {({ selected }) => {
                  return (
                    <button
                      className={`mb-[-1px] rounded-t px-6 py-2 ${selected ? "z-10 border border-gray-200 border-b-white font-bold" : ""}`}
                    >
                      {t(id)}
                    </button>
                  );
                }}
              </Tab>
            );
          })}
        </TabList>
        <TabPanels>
          {categories.map(({ component, id }, idx) => {
            return (
              <TabPanel
                className={`${idx === 0 ? "data-[selected]:rounded-tl-none" : ""} rounded border border-gray-200 p-4`}
                key={id}
              >
                {component}
              </TabPanel>
            );
          })}
        </TabPanels>
      </TabGroup>
    </>
  );
}

export default ForestTypeDescription;
