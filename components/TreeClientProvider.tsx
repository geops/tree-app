import TreeClient from "@geops/tree-lib";
import { useEffect } from "react";

import useStore from "@/store";

function TreeClientProvider({ children }: { children: React.ReactNode }) {
  const setTreeClient = useStore((state) => {
    return state.setTreeClient;
  });
  const treeClient = useStore((state) => {
    return state.treeClient;
  });
  useEffect(() => {
    const queryLog =
      new URLSearchParams(window.location.search).get("querylog") === "true";
    const client = new TreeClient({ queryLog });
    const loadCallback = (instance: TreeClient) => {
      setTreeClient(instance);
    };
    client.on("load", loadCallback);
    return () => {
      client.off("load", loadCallback);
    };
  }, [setTreeClient]);

  return treeClient && children;
}

export default TreeClientProvider;
