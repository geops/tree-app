"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { buttonStyles, primaryStyles } from "@/components/ui/Button";
import Loading from "@/components/ui/Loading";
import { useModalContext } from "@/components/ui/Modal";
import useStore from "@/store";
import useCantonalForestType from "@/utils/hooks/useCantonalForestType";

import findAgForestTypePdfPage from "./findAgForestTypePdfPage";

import type { pdfjs } from "react-pdf";

const agPdfUrl = "/data/ag/die-waldstandorte-des-kantons-aargau.pdf";

const PdfViewer = dynamic(
  () => {
    return import("@/components/PdfViewer");
  },
  {
    ssr: false,
  },
); // Needs to be dynamic due to react-pdf pdf.worker.min.mjs

function ForestTypePdfViewer({ code }: { code: null | string }) {
  const { t } = useTranslation();
  const [pdf, setPdf] = useState<null | pdfjs.PDFDocumentProxy>(null);
  const [pageNumber, setPageNumber] = useState<number>();
  const [codeSearchComplete, setCodeSearchComplete] = useState(false);
  const [pdfLoadFailed, setPdfLoadFailed] = useState(false);
  const isLoading = !codeSearchComplete && !pdfLoadFailed;

  useEffect(() => {
    setCodeSearchComplete(false);
    if (!pdf || !code) {
      return;
    }
    const controller = new AbortController();

    void findAgForestTypePdfPage(pdf, code, controller.signal)
      .then((nextPageNumber) => {
        if (!controller.signal.aborted) {
          setPageNumber(nextPageNumber);
          setCodeSearchComplete(true);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error("Failed to search AG PDF for forest type code", error);
          setCodeSearchComplete(true);
        }
      });

    return () => {
      return controller.abort();
    };
  }, [code, pdf]);

  return (
    <>
      {isLoading && <Loading>{t("userLocations.loading")}</Loading>}
      {/* Preserve layout while hidden so PDF loading and scrolling can finish. */}
      <div
        aria-hidden={isLoading}
        className={isLoading ? "pointer-events-none opacity-0" : ""}
      >
        <PdfViewer
          href={agPdfUrl}
          onLoadError={(error) => {
            console.error("Failed to load AG forest type PDF", error);
            setPdfLoadFailed(true);
          }}
          onLoadSuccess={setPdf}
          pageNumber={pageNumber}
        />
      </div>
    </>
  );
}

function ForestTypeDescription({ code }: { code: string }) {
  const { t } = useTranslation();
  const { isOpen } = useModalContext();
  const location = useStore((state) => {
    return state.location;
  });
  const cantonalForestTypeCode = useCantonalForestType();

  // The cantonal forest type code is extracted from the tiles, meaning it
  // might not be available when using the info button in the forest type
  // field dropdown. We check whether the form forest type is the same as the
  // info button's forest type code. If they are different, we ignore the
  // cantonal forest type code.
  const pdfCode =
    location?.forestTypes?.[0]?.forestType === code
      ? (cantonalForestTypeCode ?? code)
      : code;

  return (
    <div className="flex flex-col gap-2">
      <a
        className={`${buttonStyles} ${primaryStyles} self-end`}
        href={agPdfUrl}
        target="ag-data"
      >
        {t("export.exportForestTypeDescription")}
      </a>
      {/* We react to isOpen to rerender the component */}
      {isOpen ? <ForestTypePdfViewer code={pdfCode} /> : null}
    </div>
  );
}

export default ForestTypeDescription;
