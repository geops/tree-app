export const azLayers = ["azt", "azm", "aze"];

const getIsAzLayer = (id: string) => {
  return azLayers.includes(id);
};

export default getIsAzLayer;
