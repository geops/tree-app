"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { buttonStyles, primaryStyles } from "@/components/ui/Button";
import Loading from "@/components/ui/Loading";
import { useModalContext } from "@/components/ui/Modal";
import useCantonalForestType from "@/utils/hooks/useCantonalForestType";

import findAgForestTypePdfPage from "./findAgForestTypePdfPage";

import type { pdfjs } from "react-pdf";

const agPdfUrl = "/data/ag/die-waldstandorte-des-kantons-aargau.pdf";

const PdfViewer = dynamic(() => import("@/components/PdfViewer"), {
  ssr: false,
}); // Needs to be dynamic due to react-pdf pdf.worker.min.mjs

function ForestTypePdfViewer({ code }: { code: string }) {
  const { t } = useTranslation();
  const [pdf, setPdf] = useState<null | pdfjs.PDFDocumentProxy>(null);
  const [pageNumber, setPageNumber] = useState<number>();
  const [codeSearchComplete, setCodeSearchComplete] = useState(false);

  useEffect(() => {
    setCodeSearchComplete(false);
    if (!pdf) return;
    const controller = new AbortController();

    void findAgForestTypePdfPage(pdf, code, controller.signal)
      .then((nextPageNumber) => {
        console.log(nextPageNumber);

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

    return () => controller.abort();
  }, [code, pdf]);

  return (
    <>
      {!codeSearchComplete && <Loading>{t("userLocations.loading")}</Loading>}
      {/* Preserve layout while hidden so PDF loading and scrolling can finish. */}
      <div
        aria-hidden={!codeSearchComplete}
        className={codeSearchComplete ? "" : "pointer-events-none opacity-0"}
      >
        <PdfViewer
          href={agPdfUrl}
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
  const cantonalForestTypeCode = useCantonalForestType();
  console.log(cantonalForestTypeCode, code);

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
      {isOpen ? (
        <ForestTypePdfViewer code={cantonalForestTypeCode ?? code} />
      ) : null}
    </div>
  );
}

export default ForestTypeDescription;
