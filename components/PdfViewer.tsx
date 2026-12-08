"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Document, Page, pdfjs, useDocumentContext } from "react-pdf";

import Loading from "./ui/Loading";

import type { DocumentProps } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"; // we host this statically in public folder

function LazyPage({
  pageNumber,
  width,
}: {
  pageNumber: number;
  width: number;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(Math.SQRT2);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        return setIsVisible(entry.isIntersecting);
      },
      { rootMargin: "500px 0px" },
    );
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => {
      return observer.disconnect();
    };
  }, []);

  return (
    // Reserve page space even when its canvas is unmounted.
    <div
      data-page-number={pageNumber}
      ref={containerRef}
      style={{ height: width * aspectRatio }}
    >
      {isVisible ? (
        <Page
          loading={<Loading />}
          onLoadSuccess={(page) => {
            const viewport = page.getViewport({ scale: 1 });
            setAspectRatio(viewport.height / viewport.width);
          }}
          pageNumber={pageNumber}
          renderAnnotationLayer={false}
          renderTextLayer={false}
          width={width}
        />
      ) : null}
    </div>
  );
}

function PdfPages({
  pageNumber,
  width,
}: {
  pageNumber?: number;
  width: number;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pdf = useDocumentContext()?.pdf;

  useEffect(() => {
    if (!pdf || pageNumber === undefined) {
      return;
    }
    containerRef.current
      ?.querySelector(`[data-page-number="${pageNumber}"]`)
      ?.scrollIntoView({ block: "start" });
  }, [pageNumber, pdf]);

  return (
    <div ref={containerRef}>
      {Array.from({ length: pdf ? pdf.numPages : 0 }, (_, index) => {
        return (
          <LazyPage
            key={`page_${index + 1}`}
            pageNumber={index + 1}
            width={width}
          />
        );
      })}
    </div>
  );
}

function PdfViewer({
  href,
  onLoadError,
  onLoadSuccess,
  pageNumber,
}: {
  href: string;
  onLoadError?: DocumentProps["onLoadError"];
  onLoadSuccess?: DocumentProps["onLoadSuccess"];
  pageNumber?: number;
}) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    let resizeTimeout: ReturnType<typeof setTimeout>;
    const updateWidth = () => {
      setWidth(Math.max(1, container.clientWidth - 10));
    };
    updateWidth();

    const resizeObserver = new ResizeObserver(() => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(updateWidth, 50);
    });
    resizeObserver.observe(container);
    return () => {
      clearTimeout(resizeTimeout);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef}>
      {width > 0 ? (
        <Document
          file={href}
          key={href}
          loading={<Loading>{t("userLocations.loading")}</Loading>}
          onLoadError={onLoadError}
          onLoadSuccess={onLoadSuccess}
        >
          <PdfPages pageNumber={pageNumber} width={width} />
        </Document>
      ) : null}
    </div>
  );
}

export default PdfViewer;
