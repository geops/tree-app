import type { pdfjs } from "react-pdf";

async function findAgForestTypePdfPage(
  pdf: {
    getPage: (
      pageNumber: number,
    ) => Promise<Pick<pdfjs.PDFPageProxy, "cleanup" | "getTextContent">>;
    numPages: number;
  },
  code: string,
  signal: AbortSignal,
): Promise<number | undefined> {
  const searchCode = code.trim();
  if (!searchCode) {
    return undefined;
  }

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    if (signal.aborted) {
      return undefined;
    }
    const page = await pdf.getPage(pageNumber);
    try {
      if (signal.aborted) {
        return undefined;
      }
      const { items } = await page.getTextContent();
      if (signal.aborted) {
        return undefined;
      }
      const textItems = items.filter((item) => {
        return "str" in item;
      });
      const introduction = textItems.find((item) => {
        return item.str.trim() === "Eindruck/Waldbild";
      });

      // Ignore chart references and match the larger description heading.
      if (
        introduction &&
        textItems.some((item) => {
          return (
            item.str.trim() === searchCode &&
            item.height > introduction.height &&
            item.transform[5] > introduction.transform[5]
          );
        })
      ) {
        return pageNumber;
      }
    } finally {
      page.cleanup();
    }
  }
  return undefined;
}

export default findAgForestTypePdfPage;
