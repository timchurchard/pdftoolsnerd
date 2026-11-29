// PDF Tools Nerd content types. Structure only: all wording and URL rules live in ./<locale>.ts.
// Keep this file locale-free; a new language is content/<locale>.ts with the same shape.

export type Family =
  | "images-to-pdf" // JPG/PNG/WebP images become a PDF (jpg-to-pdf, png-to-pdf, image-to-pdf)
  | "pdf-to-images" // PDF pages become JPG or PNG files (pdf-to-jpg, pdf-to-png)
  | "merge"
  | "split"
  | "rotate"
  | "organise" // delete and reorder pages
  | "compress" // smaller PDF, two labelled modes (Phase 4)
  | "convert" // one image format into another (png-to-jpg, image-converter, svg-to-png)
  | "resize"
  | "compress-image"
  | "rotate-image" // quarter turns and flips
  | "crop";

export type HubId = "pdf-tools" | "image-tools";

export interface FaqItem {
  q: string;
  aHtml: string;
}

/** One tool page. The slug is the URL: content tools with id "jpg-to-pdf" live at /jpg-to-pdf/. */
export interface ToolContent {
  id: string;
  family: Family;
  /** "jpg" | "png" | "any" for images-to-pdf, "jpg" | "png" for pdf-to-images, "" otherwise. */
  mode: string;
  /** The file input's accept attribute, e.g. "image/jpeg" or "application/pdf". */
  accept: string;
  /** What the main button says, e.g. "Make the PDF". */
  actionLabel: string;
  title: string;
  metaDescription: string;
  heading: string;
  subheading: string;
  introHtml: string[];
  stepsHeading: string;
  steps: string[];
  notesHeading: string;
  notesHtml: string[];
  faqs: FaqItem[];
  /** Ids of other tool pages linked under the tool. */
  related: string[];
  hub: HubId;
}

/** A hub page (/pdf-tools/) that lists its tools as cards. */
export interface HubContent {
  id: HubId;
  title: string;
  metaDescription: string;
  heading: string;
  subheading: string;
  introHtml: string[];
  /** Tool ids shown, in order. */
  toolIds: string[];
}

/** The honest "what converts and what doesn't" page (/pdf-converter/). */
export interface ConverterContent {
  id: string;
  title: string;
  metaDescription: string;
  heading: string;
  subheading: string;
  introHtml: string[];
  canDoHeading: string;
  /** Tool id plus the one-line answer for what it does. */
  canDo: { toolId: string; line: string }[];
  cantDoHeading: string;
  cantDoHtml: string[];
  faqs: FaqItem[];
}

/** Called PdfToolsFixedPage because the units module already exports a FixedPage. */
export interface PdfToolsFixedPage {
  title: string;
  description: string;
  heading: string;
  subheading: string;
  /** Our own HTML. {{@email}} is replaced by the app. */
  body?: string;
}

/** Wording shared by the tool interfaces. The app passes these to the components. */
export interface UiText {
  files: {
    dropHere: string;
    or: string;
    choose: string;
    chooseOne: string;
    addMore: string;
    clear: string;
    remove: string;
    moveUp: string;
    moveDown: string;
    rotateLeft: string;
    rotateRight: string;
    pdfIcon: string; // alt text for the little document icon next to a PDF's name
    page: string; // "Page", for a list of PDF pages
    pages: (n: number) => string; // "3 pages" for a file card
  };
  options: {
    pageSize: string;
    a4: string;
    letter: string;
    fitToImage: string;
    orientation: string;
    auto: string;
    portrait: string;
    landscape: string;
    margin: string;
    noMargin: string;
    smallMargin: string;
    bigMargin: string;
    imageFit: string;
    fitWhole: string;
    fillPage: string;
    resolution: string;
    normalRes: string;
    highRes: string;
    quality: string;
    whichPages: string;
    whichPagesHint: string;
    pagesToDelete: string;
    allPages: string;
    chosenPages: string;
    rotateBy: string;
    splitEvery: string;
    splitExtract: string;
    // Image tools
    outputFormat: string;
    keepFormat: string;
    backgroundColour: string;
    backgroundHint: string;
    scalePercent: string;
    fitWithin: string;
    maxWidth: string;
    maxHeight: string;
    percentLabel: string;
    flipHorizontal: string;
    flipVertical: string;
    cropDrag: string;
    cropLeft: string;
    cropTop: string;
    cropRight: string;
    cropBottom: string;
    cropReset: string;
    compressRasterize: string;
    compressLossless: string;
    /** Legend over the compress mode choice. */
    compressMode: string;
    /** What each compress mode does and costs, shown under its name. */
    compressRasterizeNote: string;
    compressLosslessNote: string;
    /** Hint on the rotate-image page about the per-file turn and flip buttons. */
    flipHint: string;
  };
  progress: {
    working: string;
    done: string;
    cancel: string;
    download: string;
    downloadZip: string;
    startOver: string;
    savedText: string; // set to the human size and saving when a job finishes
    /** Summary for tools where "saved N%" means nothing (merge, split, rotate ...): "Done (3 files, 40 KB)". */
    multiSummary: (count: number, size: string) => string;
    /** Shown when a tool would have made the file bigger, so it hands back the original unchanged. */
    keptOriginal: string;
    scaledNote: string; // shown in the summary when huge images had to be scaled down for the browser
  };
  errors: {
    notPdf: (name: string) => string;
    notImage: (name: string) => string;
    /** A file that is an image, just not the kind this page takes (a JPG on the PNG-to-JPG page). */
    wrongFormat: (name: string, kinds: string) => string;
    /** How each format is named in the sentence above ("a PNG", "an SVG"). */
    formatNames: { png: string; jpg: string; webp: string; svg: string };
    /** Delete pages was asked to delete every page. */
    deleteAll: string;
    corrupt: (name: string) => string;
    encrypted: (name: string) => string;
    somethingWentWrong: string;
    bigJob: (size: string) => string; // soft warning above ~100 MB
    manyPages: (n: number) => string; // soft warning above ~300 pages
  };
}

/** Called PdfToolsSiteText because the units module already exports a SiteText. */
export interface PdfToolsSiteText {
  name: string;
  tagline: string;
  homeTitle: string;
  homeHeading: string;
  homeDescription: string;
  homeIntro: string;
  /** Extra paragraphs on the home page, under the tool cards (our own HTML). */
  homeMoreHtml: string[];
  toolsHeading: string;
  pdfHubLink: string;
  /** The matching link at the foot of an image tool's related list. */
  imageHubLink: string;
  /** Subheading of the privacy page: "Last updated 23 November 2026." */
  privacyUpdated: (date: string) => string;
  ogImageAlt: string;
  mascotAlts: { thinking: string; found: string; shrug: string };
  faqHeading: string;
  relatedHeading: string;
  privacyNote: string;
  feedbackText: string;
  /** Open-source wording: the header badge, the strip under every tool, and the footer links. */
  openSource: {
    badge: string;
    stripLead: string;
    stripMiddle: string;
    stripSelfHost: string;
    footerSource: string;
    footerSelfHost: string;
    footerIssues: string;
  };
  feedbackSubject: string;
  notFoundGoHome: string;
  footer: { to: "home" | "about" | "privacy" | "contact"; label: string }[];
}

export interface PdfToolsContent {
  locale: string;
  site: PdfToolsSiteText;
  ui: UiText;
  /** Every tool, keyed by id. The app decides which ids are built as pages. */
  tools: Record<string, ToolContent>;
  /** Tool ids shown on the home page, most wanted first. */
  popularTools: string[];
  hubs: Record<HubId, HubContent>;
  converter: ConverterContent;
  fixed: Record<"about" | "contact" | "privacy" | "notFound", PdfToolsFixedPage>;
}
