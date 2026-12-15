import { useRouter } from "next/router";
import OLFeature from "ol/Feature";
import { Point } from "ol/geom";
import { transform } from "ol/proj";
import { useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useStore from "@/store";

import translation from "../i18n/resources/de/translation.json";
import { EPSG2056 } from "../map/projection";
import style from "../map/style.json";

import Spinner from "./icons/Spinner";
import { LayersContext } from "./spatial/components/layer/LayersProvider";
import { MapContext } from "./spatial/components/Map";
import Dialog from "./ui/Dialog";

import type TreeClient from "@geops/tree-lib";
import type { Map } from "ol";
import type { Coordinate } from "ol/coordinate";
import type { FeatureLike } from "ol/Feature";
import type { EventTypes } from "ol/Observable";
import type { ProjectionLike } from "ol/proj";

import type { TreeAppLanguage } from "@/i18n/i18next";
import type { Location as MapLocationType } from "@/store";

import type { TreeAppLayerSpecification } from "./spatial/components/layer/LayersProvider";

interface TreeAppGeoJsonFeature extends Omit<FeatureLike, "properties"> {
  coordinate: number[];
  properties: {
    [name: string]: unknown;
    code: string;
  };
  sourceLayer: string;
}

const getKey = (sl: string) => {
  const layer = style.layers.find(
    // @ts-expect-error dev
    (l: TreeAppLayerSpecification) => {
      return l["source-layer"] === sl && l.metadata;
    },
  );
  return layer?.metadata?.mapping;
};

const getHasTransition = (code: string): boolean => {
  return code.includes("(") && code.endsWith(")");
};

const featuresToLocation = (treeClient: TreeClient) => {
  return (location: MapLocationType, f: TreeAppGeoJsonFeature) => {
    const key = getKey(f.sourceLayer) ?? f.sourceLayer;
    const value: string = f.properties.code.toString();
    const transition = getHasTransition(value);

    if (f.sourceLayer === "forest_types") {
      let forestType: string = value;
      let transitionForestType: null | string = null;
      if (transition) {
        [, forestType, transitionForestType] = /(.*)\((.*)\)/.exec(value) ?? [];
      }
      let forestTypeInfo;
      try {
        forestTypeInfo = treeClient.getForestTypeByCode(forestType);
      } catch (error) {
        // Log missing forest types for debugging
        console.warn(error);
      }

      const cantonalData = Object.keys(translation.profiles).reduce(
        (allCantonalData, profile) => {
          return {
            ...allCantonalData,
            [`forestType_${profile}`]: f.properties[`code_${profile}`],
            [`info_${profile}`]: f.properties[`info_${profile}`],
          };
        },
        {},
      );

      if (
        forestTypeInfo &&
        !location?.forestTypes?.find((t) => {
          return t.forestType === forestType;
        })
      ) {
        return {
          ...location,
          forestTypes: [
            ...(location.forestTypes ?? []),
            {
              forestType,
              info: forestTypeInfo,
              transition,
              transitionForestType,
              ...cantonalData,
            },
          ],
        };
      }
      return { ...location, ...cantonalData };
    }

    if (f.sourceLayer.startsWith("altitudinal_zones_")) {
      if (value === "-10") {
        return { ...location, [key]: null };
      }
      if (transition) {
        const [, azValue, transAzValue] = /(.*)\((.*)\)/.exec(value) ?? [];
        return {
          ...location,
          [key]: azValue,
          transitionAltitudinalZone: transAzValue,
        };
      }
    }

    return { ...location, [key]: value };
  };
};

const to2056 = (coordinate: Coordinate) => {
  return transform(coordinate, "EPSG:3857", EPSG2056 as ProjectionLike);
};
const to3857 = (coordinate: Coordinate) => {
  return transform(coordinate, EPSG2056 as ProjectionLike, "EPSG:3857");
};

const iconFeature: OLFeature = new OLFeature({
  geometry: new Point([4756710, -2831367]),
});

function getFeaturesFromLayers(coordinate: Coordinate, map: Map) {
  const pixel: number[] = map.getPixelFromCoordinate(coordinate);
  const features = (map?.getFeaturesAtPixel(pixel) ??
    []) as unknown as TreeAppGeoJsonFeature[];
  return features;
}

function MapLocation() {
  const map = useContext(MapContext);
  const { maplibreLayer, markerLayer, userLocationsLayer } =
    useContext(LayersContext);
  const router = useRouter();
  const mapLocation = useStore((state) => {
    return state.mapLocation;
  });
  const activeProfile = useStore((state) => {
    return state.activeProfile;
  });
  const [locationIsLoading, setLocationIsLoading] = useState(false);
  const tc = useStore((state) => {
    return state.treeClient;
  });
  const setMapLocation = useStore((state) => {
    return state.setMapLocation;
  });
  const { i18n, t } = useTranslation();

  useEffect(() => {
    const updateForm = async (
      coordinate: Coordinate,
      resetFormLocation = true,
    ) => {
      await new Promise((resolve) => {
        return setTimeout(resolve, 0);
      }); // wait one tick
      const features = getFeaturesFromLayers(coordinate, map);
      if (
        features.some((f) => {
          return (
            userLocationsLayer &&
            f.get?.("layer") === userLocationsLayer.get("id")
          );
        })
      ) {
        return;
      } // We abort if there is a custom location present

      const source = markerLayer?.getSource();
      source?.clear();
      source?.addFeature(iconFeature);

      // @ts-expect-error dev
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      iconFeature?.getGeometry()?.setCoordinates(coordinate);

      let location: MapLocationType = features
        .filter((feature) => {
          return feature.properties?.code !== undefined;
        })
        // @ts-expect-error dev
        .reduce(featuresToLocation(tc), {
          forestTypes: [],
        });
      location.coordinate = to2056(coordinate);
      if (location.forestTypes?.length === 1) {
        location = { ...location, ...location.forestTypes[0] };
      } else {
        location.forestType = undefined;
        location.transitionForestType = undefined;
        location.transition = false;
      }
      setMapLocation(location, resetFormLocation);
      void router.push(`/projection${window.location.search}`);
      if (!location.altitudinalZone) {
        setMapLocation(location, true, true, "f");
      }
      setLocationIsLoading(false);
    };

    const handleClick = (
      { coordinate }: { coordinate: Coordinate },
      resetFormLocation = true,
    ) => {
      const hasFtFeature = getFeaturesFromLayers(coordinate, map).some((f) => {
        return f.sourceLayer === "forest_types";
      });
      const currentZoom = map.getView().getZoom();
      if (currentZoom && currentZoom <= 13 && hasFtFeature) {
        setLocationIsLoading(true);
        map.getView().animate(
          {
            center: coordinate,
            duration: 500,
            zoom: 13,
          },
          () => {
            maplibreLayer?.waitForVectorTileLayerToRender("ft", () => {
              void updateForm(coordinate, resetFormLocation);
            });
          },
        );
      } else {
        setLocationIsLoading(true);
        void updateForm(coordinate, resetFormLocation);
      }
    };
    maplibreLayer?.on("loadend" as EventTypes, () => {
      if (mapLocation.coordinate) {
        void updateForm(to3857(mapLocation.coordinate), false);
      }
    });
    map.on("singleclick", handleClick);
    return () => {
      map.un("singleclick", handleClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, activeProfile]);

  return (
    <>
      {locationIsLoading ? (
        <div className="bg-red absolute bottom-28 left-1/2 z-40 -translate-x-1/2 items-center rounded-lg p-1 backdrop-blur-sm sm:bottom-[1.25rem] sm:left-[1.3rem] sm:translate-x-[unset]">
          <div className="flex w-max items-center justify-center gap-2 rounded-lg bg-white/85 px-3 py-[5px] text-primary-500">
            <Spinner className="w-5 text-primary-500" />{" "}
            <strong className="ml-2">{t("map.loadingMapLocation")}</strong>
          </div>
        </div>
      ) : null}
      <Dialog
        body={
          <ul>
            {mapLocation.forestTypes?.map((ft) => {
              const cantonalFt = ft[`forestType_${activeProfile}`];
              return (
                ft.info && (
                  <button
                    className="w-full rounded p-2 text-left text-primary-500 hover:bg-gray-100"
                    key={ft.forestType}
                    onClick={() => {
                      setMapLocation({ ...mapLocation, ...ft }, true);
                      void router.push(`/projection${window.location.search}`);
                    }}
                  >
                    <h4 className="text-primary-500">
                      {ft.transition
                        ? `${cantonalFt ?? ft.forestType} (${
                            ft.transitionForestType
                          })`
                        : (cantonalFt ?? ft.forestType)}
                    </h4>
                    <p>{ft.info[i18n.language as TreeAppLanguage]}</p>
                  </button>
                )
              );
            })}
          </ul>
        }
        className="!max-w-[600px]"
        onClose={() => {
          return setMapLocation({ ...mapLocation, forestTypes: [] });
        }}
        open={
          !mapLocation.forestType && (mapLocation?.forestTypes?.length ?? 0) > 1
        }
        title={t("forestType.select")}
      />
    </>
  );
}

export default MapLocation;
