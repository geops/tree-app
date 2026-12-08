import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { Fragment, useMemo } from "react";
import { useTranslation } from "react-i18next";

import useStore from "@/store";

import SoilTab from "./SoilTab";
import TerrainTab from "./TerrainTab";
import VegetationTab from "./VegetationTab";

import type { ForestType } from "@geops/tree-lib/types";

import type { SoilTabProps } from "./SoilTab";
import type { TerrainTabProps } from "./TerrainTab";
import type { VegetationTabProps } from "./VegetationTab";

const categories = [
  {
    id: "forestTypeDiagram.vegetation",
    render: (data: VegetationTabProps["data"]) => {
      return <VegetationTab data={data} />;
    },
  },
  {
    id: "forestTypeDiagram.terrain",
    render: (data: TerrainTabProps["data"]) => {
      return <TerrainTab data={data} />;
    },
  },
  {
    id: "forestTypeDiagram.soil.header",
    render: (data: SoilTabProps["data"]) => {
      return <SoilTab data={data} />;
    },
  },
];

export default function ForestTypeDescription({ code }: { code: string }) {
  const { t } = useTranslation();
  const treeClient = useStore((state) => {
    return state.treeClient;
  });
  const dataCh = useMemo(() => {
    return treeClient.getForestTypeByCode<ForestType>(code);
  }, [code, treeClient]);

  if (!dataCh) {
    return t("forestTypeModal.noDataMessage");
  }

  return (
    <TabGroup>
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
        {categories.map(({ id, render }, idx) => {
          return (
            <TabPanel
              className={`${idx === 0 ? "data-[selected]:rounded-tl-none" : ""} rounded border border-gray-200 p-4`}
              key={id}
            >
              {/* @ts-expect-error dev */}
              {render(dataCh)}
            </TabPanel>
          );
        })}
      </TabPanels>
    </TabGroup>
  );
}
