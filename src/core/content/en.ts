// English wording and URL rules for PDF Tools Nerd. Every word on the site comes from here.
// The claims about privacy must stay true: the tools run in the browser and files never leave the device.
import type { PdfToolsContent } from "./types";

export const en: PdfToolsContent = {
  locale: "en",
  site: {
    name: "PDF Tools Nerd",
    tagline: "PDF and image tools that run in your browser. Your files never leave your device.",
    homeTitle: "PDF Tools Nerd – Free PDF and Image Tools, No Upload",
    homeHeading: "PDF and image tools, without the upload",
    homeDescription:
      "Convert, merge, split, rotate and compress PDFs. Convert, resize and crop images. It all runs in your browser, so your files never leave your device.",
    homeIntro:
      "These tools run on your own device, inside your browser. Nothing gets uploaded, because there's no server on our side to upload to. Most PDF sites work the other way round: your file goes to them, gets processed somewhere you can't see, and comes back. Here you can check for yourself. Load a page, turn off your Wi-Fi, and use the tool.",
    homeMoreHtml: [
      "<p>It's free, there's no sign-up, and nothing gets a watermark. The real limit is your browser's memory, not a paywall. Past roughly 100 MB or 300 pages a tool warns you as soon as you add the files, so you're not left staring at a frozen tab.</p>",
      "<p>The <a href=\"/pdf-tools/\">PDF tools</a> convert to and from PDF, merge, split, rotate, delete pages and compress. The <a href=\"/image-tools/\">image tools</a> convert, resize, compress, rotate, flip and crop. Not sure where your job fits, or wondering where Word and OCR went? The <a href=\"/pdf-converter/\">PDF converter page</a> says what a browser can do and what it can't.</p>",
      "<p>Phone photos come out the right way up, and re-saving strips the location data, which is usually what you want. We never see your files, so there's nothing for us to lose or leak. The <a href=\"/privacy/\">privacy policy</a> has the details, including how to check.</p>",
    ],
    toolsHeading: "The tools",
    pdfHubLink: "All PDF tools",
    imageHubLink: "All image tools",
    privacyUpdated: (date) => `Last updated ${date}.`,
    ogImageAlt: "PDF Tools Nerd mascot: a raccoon holding a document.",
    mascotAlts: {
      thinking: "A cartoon raccoon holding a document and looking thoughtful.",
      found: "A cartoon raccoon holding up a finished document.",
      shrug: "A cartoon raccoon shrugging.",
    },
    faqHeading: "Questions people ask",
    relatedHeading: "Related tools",
    privacyNote: "Your files never leave your device. Turn off your Wi-Fi and this tool still works.",
    feedbackText: "Spotted a bug or want another tool? Email",
    openSource: {
      badge: "Open source",
      stripLead: "Open source.",
      stripMiddle: "Runs in your browser.",
      stripSelfHost: "Self-host it.",
      footerSource: "View the source",
      footerSelfHost: "Self-host",
      footerIssues: "Report an issue",
    },
    feedbackSubject: "Feedback",
    notFoundGoHome: "Back to the tools",
    footer: [
      { to: "home", label: "Home" },
      { to: "about", label: "About" },
      { to: "privacy", label: "Privacy" },
      { to: "contact", label: "Contact" },
    ],
  },

  ui: {
    files: {
      dropHere: "Drop files here",
      or: "or",
      choose: "Choose files",
      chooseOne: "Choose a file",
      addMore: "Add more files",
      clear: "Clear all",
      remove: "Remove",
      moveUp: "Move up",
      moveDown: "Move down",
      rotateLeft: "Turn left",
      rotateRight: "Turn right",
      pdfIcon: "PDF document",
      page: "Page",
      pages: (n) => `${n} ${n === 1 ? "page" : "pages"}`,
    },
    options: {
      pageSize: "Paper size",
      a4: "A4",
      letter: "US Letter",
      fitToImage: "Fit to each image",
      orientation: "Orientation",
      auto: "Automatic",
      portrait: "Portrait",
      landscape: "Landscape",
      margin: "Margins",
      noMargin: "None",
      smallMargin: "Small",
      bigMargin: "Big",
      imageFit: "Image on page",
      fitWhole: "Fit (show the whole image)",
      fillPage: "Fill (crop the edges)",
      resolution: "Resolution",
      normalRes: "Normal (72 dpi)",
      highRes: "High (144 dpi)",
      quality: "JPG quality",
      whichPages: "Pages",
      whichPagesHint: "For example 1-3, 5, 8- (leave empty for all pages; odd, even and last work too)",
      pagesToDelete: "Pages to delete",
      allPages: "All pages",
      chosenPages: "The pages I choose",
      rotateBy: "Turn by",
      splitEvery: "Split every page into its own PDF",
      splitExtract: "Extract pages into one new PDF",
      outputFormat: "Output format",
      keepFormat: "Same as the original",
      backgroundColour: "Background for transparent areas",
      backgroundHint: "JPG can't do transparency, so see-through parts get filled with this colour.",
      scalePercent: "Scale to a percentage",
      fitWithin: "Fit within a size",
      maxWidth: "Max width (px)",
      maxHeight: "Max height (px)",
      percentLabel: "Percentage",
      flipHorizontal: "Flip horizontally (mirror)",
      flipVertical: "Flip upside down",
      cropDrag: "Drag on the image to choose the crop, or type how many pixels to cut from each edge.",
      cropLeft: "Cut from left (px)",
      cropTop: "Cut from top (px)",
      cropRight: "Cut from right (px)",
      cropBottom: "Cut from bottom (px)",
      cropReset: "Reset crop",
      compressRasterize: "Smaller: text becomes images",
      compressLossless: "Keep text: small savings",
      compressMode: "Mode",
      compressRasterizeNote:
        "Redraws each page as a photo. That can shrink a scan a lot, but the text stops being selectable and searchable. On a PDF that's mostly real text it usually makes the file bigger, and if it does you get your original back.",
      compressLosslessNote:
        "Strips metadata and repacks the file. Every page looks identical and the text stays selectable. How much it saves depends on the PDF: ones made by a browser often shrink by a third or more, ones that were already tidy hardly shrink at all.",
      flipHint: "Turn or flip each picture with the buttons on its card (⟲ ⟳ turn, ⇋ mirror, ⇵ upside down), then press the button below.",
    },
    progress: {
      working: "Working…",
      done: "Done",
      cancel: "Cancel",
      download: "Download",
      downloadZip: "Download all as a zip",
      startOver: "Start over",
      savedText: "Finished: {before} in, {after} out ({saved})",
      multiSummary: (count, size) => `Done (${count} ${count === 1 ? "file" : "files"}, ${size}).`,
      keptOriginal: "That would have made the file bigger, so here's your original file back, untouched.",
      scaledNote: "Some images were too big for your browser to draw at full size, so they were scaled down first.",
    },
    errors: {
      notPdf: (name) => `"${name}" doesn't look like a PDF. This tool needs a .pdf file.`,
      notImage: (name) => `"${name}" isn't a JPG, PNG or WebP image.`,
      wrongFormat: (name, kinds) => `"${name}" isn't ${kinds}. This page only takes that one kind; the image converter takes them all.`,
      formatNames: { png: "a PNG", jpg: "a JPG", webp: "a WebP", svg: "an SVG" },
      deleteAll: "That would delete every page, and a PDF needs at least one. Take a page or two off the list.",
      corrupt: (name) => `"${name}" won't open. It might be damaged, or not the kind of file its name says.`,
      encrypted: (name) => `"${name}" is password-protected, and this tool can't open locked PDFs because it has no way to ask you for the password.`,
      somethingWentWrong: "Something went wrong with that file. Nothing was sent anywhere. Try again, or try a smaller file.",
      bigJob: (size) => `That's about ${size} of files, and your browser has to hold them all in memory, so it may struggle. Splitting the job in two is safer, but you can carry on.`,
      manyPages: (n) => `That's ${n} pages, and your browser has to hold them all in memory, so it may struggle. A smaller range is safer, but you can carry on.`,
    },
  },

  popularTools: [
    "jpg-to-pdf",
    "pdf-to-jpg",
    "image-to-pdf",
    "merge-pdf",
    "split-pdf",
    "compress-pdf",
  ],

  tools: {
    "jpg-to-pdf": {
      id: "jpg-to-pdf",
      family: "images-to-pdf",
      mode: "jpg",
      accept: "image/jpeg,.jpg,.jpeg",
      actionLabel: "Make the PDF",
      title: "JPG to PDF – Turn JPG Photos into a PDF in Your Browser",
      metaDescription:
        "Turn JPG photos into one PDF without uploading anything. Put them in order, pick the paper size, download. Your files never leave your device.",
      heading: "JPG to PDF",
      subheading: "Turn JPG photos into one PDF, right in your browser.",
      introHtml: [
        "<p>Converting JPG to PDF takes three moves. Add your photos, drag them into the order you want, and download one PDF with a page for each. It all happens in your browser, so there's no upload, no queue and no size limit from us.</p>",
        "<p>People usually need this for scans, receipts, forms and photos of homework: anything that has to go out as one tidy document instead of a dozen attachments.</p>",
      ],
      stepsHeading: "How to turn a JPG into a PDF",
      steps: [
        "Choose your JPG files, or drag them onto the box.",
        "Use the up and down buttons to set the order. Turn any photo that's on its side.",
        "Pick a paper size, orientation and margins. A4 with small margins suits most things.",
        "Press Make the PDF, then Download.",
      ],
      notesHeading: "What to expect",
      notesHtml: [
        "<li>Your photos never leave your device. Load the page, switch off your Wi-Fi and it still works. That's the test.</li>",
        "<li>One photo, one page, in the order shown in the list.</li>",
        "<li>Upright photos go into the PDF untouched: no extra compression, no resizing, no watermark. A photo that needs turning (it has a rotation tag, or you turned it) is redrawn first, at high quality.</li>",
        "<li>Phone photos with a rotation tag come out the right way up, so no sideways pages.</li>",
        "<li>Past about 100 MB of photos your browser may run out of memory. You'll get a warning first, and splitting the job in two usually fixes it.</li>",
      ],
      faqs: [
        {
          q: "Is there a file size limit?",
          aHtml:
            "<p>Not from us. Your device's memory is the real limit, and past about 100 MB of photos we'll warn you. If it's too much, make two PDFs and <a href=\"/merge-pdf/\">merge them</a> afterwards.</p>",
        },
        {
          q: "Do you compress or resize my photos?",
          aHtml:
            "<p>No. An upright JPG goes into the PDF exactly as it is, so the PDF ends up about as big as your photos added together. If that's too big, shrink the photos first with the <a href=\"/compress-image/\">image compressor</a>.</p>",
        },
        {
          q: "Are my photos really not uploaded?",
          aHtml:
            "<p>Really not. The tool is part of this page and runs in your browser, and there's no server on our side that could receive a file. Don't take our word for it: load the page, switch off your Wi-Fi and make the PDF. The <a href=\"/privacy/\">privacy policy</a> has the details.</p>",
        },
        {
          q: "Can I mix JPG and PNG?",
          aHtml:
            "<p>Not here, but the <a href=\"/image-to-pdf/\">image to PDF tool</a> takes JPG, PNG and WebP together. It works the same way, one page per image.</p>",
        },
        {
          q: "Why is one page sideways?",
          aHtml:
            "<p>Phone photos carry a rotation tag and we apply it, so this is rare. If one still comes out sideways, press its turn button in the list before you make the PDF.</p>",
        },
      ],
      related: ["image-to-pdf", "png-to-pdf", "pdf-to-jpg", "merge-pdf", "rotate-pdf"],
      hub: "pdf-tools",
    },

    "png-to-pdf": {
      id: "png-to-pdf",
      family: "images-to-pdf",
      mode: "png",
      accept: "image/png,.png",
      actionLabel: "Make the PDF",
      title: "PNG to PDF – Turn PNG Images into a PDF in Your Browser",
      metaDescription:
        "Turn PNG screenshots, scans or charts into one PDF without uploading anything. Order them, pick the paper size, download. Files stay on your device.",
      heading: "PNG to PDF",
      subheading: "Turn PNG images into one PDF, on your own device.",
      introHtml: [
        "<p>Add your PNGs (screenshots, scans, charts, whatever you've got), put them in order and download one PDF with a page for each. Nothing is uploaded. The conversion runs in your browser.</p>",
        "<p>PNG is lossless, so text and sharp edges survive the trip. That's why it's the better starting point for screenshots and scans of documents.</p>",
      ],
      stepsHeading: "How to turn a PNG into a PDF",
      steps: [
        "Choose your PNG files, or drag them onto the box.",
        "Use the up and down buttons to put the images in order.",
        "Pick the paper size, orientation and margins.",
        "Press Make the PDF, then Download.",
      ],
      notesHeading: "What happens to your images",
      notesHtml: [
        "<li>Your images never leave your device, and you can prove it: load the page, switch off your Wi-Fi, make the PDF.</li>",
        "<li>Nothing about the pixels changes. PNG is lossless and so is the PDF, so text stays sharp.</li>",
        "<li>Transparent areas stay transparent, and the page behind them is white, so they look white in most viewers. Add margins if you want a visible border.</li>",
        "<li>Past about 100 MB of images your browser may run out of memory. You'll get a warning first.</li>",
      ],
      faqs: [
        {
          q: "Will my screenshots stay sharp?",
          aHtml:
            "<p>Yes, nothing is re-compressed in a way that costs quality. One catch: an image smaller than the page gets scaled up to fit it, which can look soft. Choose \"Fit to each image\" as the paper size and each page matches its image instead.</p>",
        },
        {
          q: "Is there a size limit?",
          aHtml:
            "<p>Not from us. Your device's memory is the limit, and past about 100 MB we'll warn you. If it comes to that, make two PDFs and <a href=\"/merge-pdf/\">merge them</a>.</p>",
        },
        {
          q: "Can I mix PNG and JPG?",
          aHtml:
            "<p>Yes, on the <a href=\"/image-to-pdf/\">image to PDF page</a>, which takes JPG, PNG and WebP together.</p>",
        },
        {
          q: "Will the PDF be bigger than my PNG?",
          aHtml:
            "<p>It can go either way. PDFs store the pixels a little differently, so you'll often land within a few percent of the original, and sometimes well under it. It won't balloon.</p>",
        },
      ],
      related: ["image-to-pdf", "jpg-to-pdf", "pdf-to-png", "merge-pdf", "compress-pdf"],
      hub: "pdf-tools",
    },

    "image-to-pdf": {
      id: "image-to-pdf",
      family: "images-to-pdf",
      mode: "any",
      accept: "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
      actionLabel: "Make the PDF",
      title: "Image to PDF – JPG, PNG and WebP to PDF, No Upload",
      metaDescription:
        "Turn JPG, PNG and WebP images into one PDF without uploading anything. Mix formats, set the order, pick the paper size. Files stay on your device.",
      heading: "Image to PDF",
      subheading: "JPG, PNG and WebP images become one PDF, no upload.",
      introHtml: [
        "<p>Drop in any mix of JPG, PNG and WebP, set the order, and download one PDF with a page for each image. It runs in your browser, so nothing is uploaded and we don't cap how many you add.</p>",
        "<p>Use this page when your pictures aren't all the same kind: phone photos (usually JPG), screenshots (usually PNG) and the odd WebP saved from a website.</p>",
      ],
      stepsHeading: "How to turn images into a PDF",
      steps: [
        "Choose your images, or drag them onto the box.",
        "Set the order with the up and down buttons. Turn any that are on their side.",
        "Pick the paper size, orientation and margins, or fit each page to its image.",
        "Press Make the PDF, then Download.",
      ],
      notesHeading: "Worth knowing",
      notesHtml: [
        "<li>No upload happens, because there's nowhere to upload to. The conversion runs inside this page.</li>",
        "<li>JPG and PNG go in with their pixels untouched.</li>",
        "<li>PDF can't hold WebP, so each WebP is redrawn as a PNG first. Any see-through areas turn white.</li>",
        "<li>Photos with a rotation tag come out the right way up.</li>",
        "<li>Past about 100 MB your browser may run out of memory. You'll get a warning first, and splitting the job helps.</li>",
      ],
      faqs: [
        {
          q: "Which image types work?",
          aHtml:
            "<p>JPG, PNG and WebP. HEIC photos from an iPhone aren't supported yet. Either set the camera to Most Compatible (Settings, Camera, Formats) or share the photos as JPGs.</p>",
        },
        {
          q: "Can each page match its image instead of A4?",
          aHtml:
            "<p>Yes. Choose \"Fit to each image\" as the paper size and every page takes its image's own proportions, with no white edges.</p>",
        },
        {
          q: "Is there a limit on how many images?",
          aHtml:
            "<p>Not from us. Memory is the practical limit: past about 100 MB, or several hundred photos, your browser may give up. You'll get a warning first, and you can <a href=\"/merge-pdf/\">merge PDFs</a> if you split the job.</p>",
        },
        {
          q: "Does it work offline?",
          aHtml:
            "<p>Yes, once the page has loaded. The tool is part of the page, so you can switch off your Wi-Fi and it still converts your images.</p>",
        },
      ],
      related: ["jpg-to-pdf", "png-to-pdf", "pdf-to-jpg", "merge-pdf", "rotate-pdf"],
      hub: "pdf-tools",
    },

    "pdf-to-jpg": {
      id: "pdf-to-jpg",
      family: "pdf-to-images",
      mode: "jpg",
      accept: "application/pdf,.pdf",
      actionLabel: "Convert to JPG",
      title: "PDF to JPG – Save PDF Pages as JPG Images, No Upload",
      metaDescription:
        "Turn PDF pages into JPG images in your browser. Pick the pages and the quality, then download one image per page or a zip. Nothing is uploaded.",
      heading: "PDF to JPG",
      subheading: "Save PDF pages as JPG images, on your device.",
      introHtml: [
        "<p>Choose a PDF and every page becomes a JPG. Download them one by one or as a zip. Your browser opens the PDF, not us, so nothing is uploaded.</p>",
        "<p>Handy when you need a page as a picture: a scan for a slide deck, one page to send in a messaging app, a form to post online.</p>",
      ],
      stepsHeading: "How to convert a PDF to JPG",
      steps: [
        "Choose your PDF, or drag it onto the box.",
        "Leave the Pages box empty for every page, or type a range like 1-3, 5, 8-.",
        "Pick a resolution. Normal is fine for screens; high gives you twice the pixels.",
        "Press Convert to JPG, then download the images or the zip.",
      ],
      notesHeading: "What you get",
      notesHtml: [
        "<li>Your PDF never leaves your device. Your browser does the reading and drawing, and it still works with the Wi-Fi off once the page has loaded.</li>",
        "<li>Each page becomes one JPG named after the PDF: page 3 of \"report.pdf\" is \"report-page-3.jpg\".</li>",
        "<li>JPG suits photos and sharing. For pages that are mostly text, <a href=\"/pdf-to-png/\">PNG</a> stays sharper.</li>",
        "<li>Password-protected PDFs can't be opened. We can't ask you for the password, so the tool tells you instead of failing quietly.</li>",
        "<li>Over about 300 pages your browser may struggle. You'll get a warning first, and doing it in two halves works.</li>",
      ],
      faqs: [
        {
          q: "How do I convert only some pages?",
          aHtml:
            "<p>Type them in the Pages box. \"1-3, 5, 8-\" means pages 1 to 3, page 5, and page 8 to the end. \"odd\", \"even\" and \"last\" work too. Empty means everything.</p>",
        },
        {
          q: "Does my PDF get sent anywhere?",
          aHtml:
            "<p>No. Your browser reads and draws the PDF on your device, and there's no server on our side in the loop. Check it yourself: load the page, turn off your Wi-Fi, convert.</p>",
        },
        {
          q: "What resolution do I get?",
          aHtml:
            "<p>Normal draws each page at 72 dpi, one pixel per PDF point. That's fine on a screen and soft if you print it. High doubles it to 144 dpi. If you need print quality you'd want more than we offer, so think of this as a screen-and-sharing tool. The quality slider trades file size against sharpness, and 85% is a good default.</p>",
        },
        {
          q: "Why are my pages blank?",
          aHtml:
            "<p>Usually it's a damaged or password-protected file, and the tool says so. If the page does open, fonts the PDF doesn't carry get swapped for similar ones, so text can shift a little. It shouldn't vanish.</p>",
        },
        {
          q: "Can I get PNGs instead?",
          aHtml: "<p>Yes, with the <a href=\"/pdf-to-png/\">PDF to PNG tool</a>. The files are bigger and the text stays crisper.</p>",
        },
      ],
      related: ["pdf-to-png", "jpg-to-pdf", "image-to-pdf", "split-pdf", "rotate-pdf"],
      hub: "pdf-tools",
    },

    "pdf-to-png": {
      id: "pdf-to-png",
      family: "pdf-to-images",
      mode: "png",
      accept: "application/pdf,.pdf",
      actionLabel: "Convert to PNG",
      title: "PDF to PNG – Save PDF Pages as PNG Images, No Upload",
      metaDescription:
        "Convert PDF to PNG in your browser. Pick the pages, download one PNG per page or a zip. Text stays sharp and nothing is uploaded.",
      heading: "PDF to PNG",
      subheading: "Save PDF pages as PNG images, no upload.",
      introHtml: [
        "<p>Choose a PDF and every page becomes a PNG, one download each or all in a zip. It runs in your browser, so your document never goes anywhere.</p>",
        "<p>PNG keeps hard edges hard, which matters for pages of text, line drawings, screenshots and charts. For photo pages, <a href=\"/pdf-to-jpg/\">JPG</a> gives much smaller files.</p>",
      ],
      stepsHeading: "How to convert a PDF to PNG",
      steps: [
        "Choose your PDF, or drag it onto the box.",
        "Leave the Pages box empty for every page, or type a range like 1-3, 5, 8-.",
        "Pick a resolution: normal for screens, high if you want more pixels.",
        "Press Convert to PNG, then download the images or the zip.",
      ],
      notesHeading: "Before you convert",
      notesHtml: [
        "<li>Nothing is uploaded: your PDF never leaves your device. Go offline after the page loads if you'd like to see for yourself.</li>",
        "<li>Each page becomes one PNG: page 3 of \"report.pdf\" is \"report-page-3.png\".</li>",
        "<li>The catch is size. PNGs are big, especially for photo-heavy pages. That's the price of pixel-perfect text.</li>",
        "<li>Password-protected PDFs can't be opened, and the tool says so.</li>",
      ],
      faqs: [
        {
          q: "When is PNG better than JPG?",
          aHtml:
            "<p>For pages with text, tables or line drawings. PNG keeps the edges sharp where JPG smudges them. For a page that's one big photo, JPG is usually fine and a lot smaller.</p>",
        },
        {
          q: "How do I convert a single page?",
          aHtml: "<p>Type its number in the Pages box, just \"3\", and press Convert.</p>",
        },
        {
          q: "Is there a page limit?",
          aHtml:
            "<p>Not from us. PNG output eats memory, though, so past about 300 pages your browser may struggle. You'll get a warning first, and converting in two halves works.</p>",
        },
        {
          q: "Is it safe for private documents?",
          aHtml: "<p>It's as safe as your own computer, because that's where the work happens. Nothing is uploaded, and turning off your Wi-Fi after the page loads proves it.</p>",
        },
      ],
      related: ["pdf-to-jpg", "png-to-pdf", "split-pdf", "rotate-pdf", "delete-pdf-pages"],
      hub: "pdf-tools",
    },

    "merge-pdf": {
      id: "merge-pdf",
      family: "merge",
      mode: "",
      accept: "application/pdf,.pdf",
      actionLabel: "Merge PDFs",
      title: "Merge PDF – Combine PDF Files in Your Browser, No Upload",
      metaDescription:
        "Merge PDF files into one in your browser. Add files, drag them into order, download the result. Nothing is uploaded and we set no file limit.",
      heading: "Merge PDF",
      subheading: "Combine PDF files into one, right in your browser.",
      introHtml: [
        "<p>Add your PDFs, put them in order, and download one file. The first PDF's pages come first, then the next file's, and so on. The merge happens on your device. Nothing is uploaded.</p>",
        "<p>It's for scans, contracts, homework, anything where someone says \"just send me one file\".</p>",
      ],
      stepsHeading: "How to merge PDF files",
      steps: [
        "Choose the PDFs, or drag them onto the box.",
        "Set the order with the up and down buttons. Turn any file that's the wrong way round.",
        "Press Merge PDFs.",
        "Download the result. It's named after the first file, like \"report-merged.pdf\".",
      ],
      notesHeading: "Before you merge",
      notesHtml: [
        "<li>Your PDFs never leave your device, which matters when they're contracts or scans of IDs. Switch off your Wi-Fi and it still works.</li>",
        "<li>Pages come across exactly as they look. Bookmarks, links and form fields don't make the trip.</li>",
        "<li>Password-protected PDFs can't be included, and the tool tells you which one.</li>",
        "<li>Nothing is re-compressed or resized.</li>",
        "<li>Past about 100 MB in total your browser may run out of memory. You'll get a warning first, and merging in two batches works.</li>",
      ],
      faqs: [
        {
          q: "How many PDFs can I merge?",
          aHtml:
            "<p>As many as your browser can hold in memory. A handful is easy. Hundreds of big ones may be too much, and you'll get a warning before it gets there.</p>",
        },
        {
          q: "Does merging change the order of pages inside a PDF?",
          aHtml: "<p>No. Each file keeps its own page order. The merge only decides which file comes after which.</p>",
        },
        {
          q: "Can I merge the same PDF twice?",
          aHtml: "<p>Yes. Add the file again and it shows up in the list a second time.</p>",
        },
        {
          q: "The documents are confidential. Is this safe?",
          aHtml:
            "<p>The merge happens inside your browser, on your device, so there's nothing to upload to. Load the page, switch off your Wi-Fi, and it still works. The <a href=\"/privacy/\">privacy policy</a> explains the rest.</p>",
        },
        {
          q: "One of my files is sideways.",
          aHtml: "<p>Use the turn buttons on that file's card before you merge. That turns every page in it. To turn only some pages, use the <a href=\"/rotate-pdf/\">rotate tool</a> first.</p>",
        },
      ],
      related: ["split-pdf", "jpg-to-pdf", "rotate-pdf", "delete-pdf-pages", "pdf-to-jpg"],
      hub: "pdf-tools",
    },

    "split-pdf": {
      id: "split-pdf",
      family: "split",
      mode: "",
      accept: "application/pdf,.pdf",
      actionLabel: "Split the PDF",
      title: "Split PDF – Separate PDF Pages, in Your Browser",
      metaDescription:
        "Split a PDF in your browser: one PDF per page, or pull out just the pages you choose. No upload, no watermark. Your file stays on your device.",
      heading: "Split PDF",
      subheading: "One PDF per page, or just the pages you pick.",
      introHtml: [
        "<p>Splitting a PDF means two different jobs, so there are two modes. \"Split every page\" turns each page into its own PDF and hands you the lot as a zip. \"Extract pages\" keeps only the pages you name, in the order you name them, in one new PDF.</p>",
        "<p>Both run in your browser. The document never leaves your device.</p>",
      ],
      stepsHeading: "How to split a PDF",
      steps: [
        "Choose your PDF, or drag it onto the box.",
        "Pick a mode: one PDF per page, or extract the pages you want.",
        "To extract, type the pages in the Pages box: \"1-3, 5, 8-\" (odd, even and last work too).",
        "Press Split the PDF, then download the result. You get a zip if there's more than one file.",
      ],
      notesHeading: "What you'll get",
      notesHtml: [
        "<li>The split happens on your device, so your PDF never leaves it. It still works with your Wi-Fi off once the page has loaded.</li>",
        "<li>Extract is also how you reorder pages. Type them in the order you want, like \"5, 1-3\".</li>",
        "<li>Pages keep their look and size.</li>",
        "<li>Password-protected PDFs can't be split, and the tool says so.</li>",
        "<li>Every piece carries its own copy of the fonts and images it uses, so the pieces can add up to more than the original.</li>",
      ],
      faqs: [
        {
          q: "How do I pull out one page?",
          aHtml:
            "<p>Choose \"Extract pages\", type the page number in the Pages box (just \"4\") and press Split. You get a one-page PDF.</p>",
        },
        {
          q: "How do I split every page into its own file?",
          aHtml:
            "<p>Choose \"Split every page\" and press Split. You get one PDF per page, all in a single zip.</p>",
        },
        {
          q: "Can I reorder pages while I extract?",
          aHtml:
            "<p>Yes. The Pages box keeps the order you type, so \"4, 1-3\" puts page 4 first. To remove pages without reordering anything, use <a href=\"/delete-pdf-pages/\">delete pages</a>.</p>",
        },
        {
          q: "Will the files be smaller?",
          aHtml:
            "<p>Each piece will be, but together they can add up to more than the original, because every file carries its own fonts and images. For a genuinely smaller file, try the <a href=\"/compress-pdf/\">compress tool</a>.</p>",
        },
        {
          q: "Does the PDF leave my computer?",
          aHtml: "<p>No. The split happens in your browser. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["merge-pdf", "delete-pdf-pages", "rotate-pdf", "pdf-to-jpg", "compress-pdf"],
      hub: "pdf-tools",
    },

    "rotate-pdf": {
      id: "rotate-pdf",
      family: "rotate",
      mode: "",
      accept: "application/pdf,.pdf",
      actionLabel: "Turn the pages",
      title: "Rotate PDF – Turn PDF Pages by 90, 180 or 270 Degrees",
      metaDescription:
        "Rotate a PDF in your browser. Turn every page or just the ones you pick by 90, 180 or 270 degrees. No upload, and the file never leaves your device.",
      heading: "Rotate PDF",
      subheading: "Turn pages by 90, 180 or 270 degrees. No upload.",
      introHtml: [
        "<p>Scanned something sideways? Choose the PDF, say which pages to turn and how far, and download the result. Pages that were already turned keep their rotation and get turned further, so a page at 90° turned by 90° ends up at 180°.</p>",
        "<p>The change happens on your device, in your browser. Nothing is uploaded.</p>",
      ],
      stepsHeading: "How to rotate a PDF",
      steps: [
        "Choose your PDF, or drag it onto the box.",
        "Pick which pages: all of them, or type a range like 1-3, 5 in the Pages box.",
        "Choose how far to turn: 90, 180 or 270 degrees.",
        "Press Turn the pages, then download the file.",
      ],
      notesHeading: "What happens to the file",
      notesHtml: [
        "<li>Your PDF never leaves your device. Rotating is a quick edit made locally, and it still works offline once the page has loaded.</li>",
        "<li>The rotation is saved the way PDF editors save it, so text stays selectable and searchable. Nothing is redrawn or recompressed.</li>",
        "<li>Pages you don't pick stay exactly as they were.</li>",
        "<li>Password-protected PDFs can't be opened, and the tool says so.</li>",
      ],
      faqs: [
        {
          q: "Can I turn just some pages?",
          aHtml:
            "<p>Yes. Choose \"The pages I choose\" and type them, like \"1, 4-6\". Everything else stays as it was.</p>",
        },
        {
          q: "Will rotating make the text blurry?",
          aHtml:
            "<p>No. The page isn't redrawn. Only its stored rotation value changes, which is the same thing a PDF editor does. The file stays almost exactly the same size.</p>",
        },
        {
          q: "My scan has a photo lying sideways on an upright page.",
          aHtml:
            "<p>Turning a page turns everything on it, so that won't fix a single sideways photo. Turning one picture alone means redrawing the page, which is an editing job, not a rotation.</p>",
        },
        {
          q: "Is the PDF sent anywhere to be rotated?",
          aHtml: "<p>No. The rotation happens in your browser. Turn off your Wi-Fi and it still works.</p>",
        },
      ],
      related: ["merge-pdf", "split-pdf", "delete-pdf-pages", "pdf-to-jpg", "compress-pdf"],
      hub: "pdf-tools",
    },

    "delete-pdf-pages": {
      id: "delete-pdf-pages",
      family: "organise",
      mode: "",
      accept: "application/pdf,.pdf",
      actionLabel: "Save the new PDF",
      title: "Delete PDF Pages – Remove Pages from a PDF, No Upload",
      metaDescription:
        "Delete pages from a PDF in your browser. Type the pages to remove, download the rest. Nothing is uploaded and nothing gets a watermark.",
      heading: "Delete PDF pages",
      subheading: "Remove the pages you don't want. No upload.",
      introHtml: [
        "<p>Choose a PDF, type the pages you want gone (a number each, or a range like 1-3, 5), and download what's left. The pages you keep stay in their original order. To put pages in a different order, use the extract mode on the <a href=\"/split-pdf/\">split tool</a> instead.</p>",
        "<p>The blank page at the end of a scan, the adverts in the middle, the page you never meant to include: this is for those.</p>",
      ],
      stepsHeading: "How to delete pages from a PDF",
      steps: [
        "Choose your PDF, or drag it onto the box.",
        "Type the pages to remove in the Pages box: \"1-3, 5, last\" (odd and even work too).",
        "Press Save the new PDF, then download it.",
      ],
      notesHeading: "Before you delete",
      notesHtml: [
        "<li>No upload: the pages are removed in your browser, and the PDF never leaves your device.</li>",
        "<li>The pages you keep are untouched: same look, same text, still selectable.</li>",
        "<li>You can't delete every page. A PDF needs at least one.</li>",
        "<li>Password-protected PDFs can't be opened, and the tool says so.</li>",
      ],
      faqs: [
        {
          q: "How do I delete the last page?",
          aHtml: "<p>Type \"last\" in the Pages box. Ranges work too: \"8-\" deletes page 8 and everything after it.</p>",
        },
        {
          q: "Can I delete every second page?",
          aHtml: "<p>Yes. \"even\" or \"odd\" in the Pages box picks them all in one word.</p>",
        },
        {
          q: "Does deleting pages make the file smaller?",
          aHtml:
            "<p>Sometimes, when the pages you removed held the big images. Pages that share images and fonts with the ones you keep free up very little. For size, the <a href=\"/compress-pdf/\">compress tool</a> is the better bet.</p>",
        },
        {
          q: "Where do the deleted pages go?",
          aHtml: "<p>Nowhere. They're removed in your browser, and the original file on your computer isn't changed. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["split-pdf", "rotate-pdf", "merge-pdf", "compress-pdf", "pdf-to-jpg"],
      hub: "pdf-tools",
    },

    "png-to-jpg": {
      id: "png-to-jpg",
      family: "convert",
      mode: "png-to-jpg",
      accept: "image/png,.png",
      actionLabel: "Convert to JPG",
      title: "PNG to JPG – Convert PNG Images to JPG in Your Browser",
      metaDescription:
        "Convert PNG to JPG without uploading anything. Pick the quality, choose what fills transparent areas, download one file or a zip. Stays on your device.",
      heading: "PNG to JPG",
      subheading: "Turn PNG images into JPGs, no upload.",
      introHtml: [
        "<p>Add your PNGs and download them as JPGs, one each or all in a zip. It happens in your browser, so there's no upload and no queue.</p>",
        "<p>JPGs are usually far smaller than PNGs, which is why they're the right format for photos going on a website, into an email or onto a form. For screenshots with text in them, keep the PNG: JPG smudges sharp edges.</p>",
      ],
      stepsHeading: "How to convert a PNG to JPG",
      steps: [
        "Choose your PNG files, or drag them onto the box.",
        "Pick the JPG quality. 85% suits most photos.",
        "Check the background colour for transparent areas (white unless you change it).",
        "Press Convert to JPG, then download the files or the zip.",
      ],
      notesHeading: "What changes",
      notesHtml: [
        "<li>Your images never leave your device. Turn off your Wi-Fi after the page loads and the conversion still works.</li>",
        "<li>JPG can't do transparency, so see-through pixels get filled with the colour you choose. A logo with a clear background ends up sitting on that colour.</li>",
        "<li>The result is a normal photo-style JPG. Sharp edges and small text come out slightly soft.</li>",
        "<li>Metadata is dropped, including any location data.</li>",
      ],
      faqs: [
        {
          q: "Will the file get smaller?",
          aHtml:
            "<p>Usually, and often by half or more for big images with lots of colour. Tiny icons and images with very few colours can come out bigger as JPG. If that happens, keep the PNG.</p>",
        },
        {
          q: "Why is my transparent background white?",
          aHtml:
            "<p>JPG can't store transparency, so something has to sit behind the see-through parts. White suits most things. If the image is going onto a coloured page or slide, set the background colour to match before you convert.</p>",
        },
        {
          q: "Does converting lose quality?",
          aHtml:
            "<p>A little, by design. JPG saves space by approximating the picture. At 85% you'd struggle to see the difference on a photo. On text and sharp lines you can, which is why PNG is the better home for those.</p>",
        },
        {
          q: "Can I convert lots at once?",
          aHtml: "<p>Yes. Drop in a whole folder's worth and download the results as one zip.</p>",
        },
      ],
      related: ["jpg-to-png", "image-converter", "webp-to-jpg", "compress-image", "resize-image"],
      hub: "image-tools",
    },

    "jpg-to-png": {
      id: "jpg-to-png",
      family: "convert",
      mode: "jpg-to-png",
      accept: "image/jpeg,.jpg,.jpeg",
      actionLabel: "Convert to PNG",
      title: "JPG to PNG – Convert JPG Photos to PNG in Your Browser",
      metaDescription:
        "Convert JPG to PNG without uploading anything. Photos come out the right way up, location data is stripped, and files stay on your device.",
      heading: "JPG to PNG",
      subheading: "Turn JPG photos into PNG images, on your device.",
      introHtml: [
        "<p>Add your JPGs and download PNGs, with a zip if there are several. It runs in your browser, so nothing is uploaded and we set no size limit.</p>",
        "<p>Be clear about what this does. PNG won't make a photo sharper, because the detail the JPG threw away is gone for good. What you get is a copy that won't lose any more, in a format some apps and print shops insist on. The price is size: a photo saved as PNG is often several times bigger. To go smaller, use the <a href=\"/compress-image/\">compress tool</a>.</p>",
      ],
      stepsHeading: "How to convert a JPG to PNG",
      steps: [
        "Choose your JPG files, or drag them onto the box.",
        "Press Convert to PNG.",
        "Download the files, or the zip if there are several.",
      ],
      notesHeading: "What changes and what doesn't",
      notesHtml: [
        "<li>Your photos never leave your device. The conversion happens in this tab, with no upload.</li>",
        "<li>Photos taken sideways (they carry a rotation tag) come out the right way up.</li>",
        "<li>Converting strips the metadata, including where the photo was taken. Handy if it's going somewhere public, a problem if you needed that data.</li>",
        "<li>Expect the PNG to be much bigger than the JPG you started with.</li>",
      ],
      faqs: [
        {
          q: "Why did my file get bigger?",
          aHtml:
            "<p>JPG saves space by approximating the picture, and PNG stores every pixel exactly. Converting can't add the lost detail back, so the PNG version of a photo is often several times the size of the JPG. For smaller files use the <a href=\"/compress-image/\">compress tool</a>.</p>",
        },
        {
          q: "Does it remove the location where a photo was taken?",
          aHtml:
            "<p>Yes, along with the rest of the metadata. The PNG has none. That's useful before you post a photo publicly, and no use at all if you wanted the data kept.</p>",
        },
        {
          q: "Will a sideways photo come out sideways?",
          aHtml: "<p>No. We apply the rotation tag during the conversion, so phone photos come out upright. The tag itself is then gone, because PNG doesn't carry it.</p>",
        },
        {
          q: "Where does the conversion happen?",
          aHtml: "<p>In your browser, on your device. Nothing is uploaded. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["png-to-jpg", "image-converter", "webp-to-png", "compress-image", "resize-image"],
      hub: "image-tools",
    },

    "webp-to-jpg": {
      id: "webp-to-jpg",
      family: "convert",
      mode: "webp-to-jpg",
      accept: "image/webp,.webp",
      actionLabel: "Convert to JPG",
      title: "WebP to JPG – Convert WebP Images to JPG, No Upload",
      metaDescription:
        "Convert WebP to JPG in your browser. Got a WebP that nothing will open? Turn it into a normal JPG without uploading it anywhere.",
      heading: "WebP to JPG",
      subheading: "Turn WebP images into JPGs, no upload.",
      introHtml: [
        "<p>WebP is everywhere on the web, but plenty of apps, editors and forms still won't take it. Add your WebP files here and download ordinary JPGs, converted in your browser and never uploaded.</p>",
        "<p>Photos look the same at normal quality settings. See-through areas are filled with a colour you pick.</p>",
      ],
      stepsHeading: "How to convert a WebP to JPG",
      steps: [
        "Choose your WebP files, or drag them onto the box.",
        "Pick the JPG quality. 85% suits most photos.",
        "Check the background colour for transparent areas (white unless you change it).",
        "Press Convert to JPG, then download the files or the zip.",
      ],
      notesHeading: "Before you convert",
      notesHtml: [
        "<li>No upload: the conversion runs in this tab, and your images never leave your device.</li>",
        "<li>JPG can't hold transparency, so see-through parts of the WebP are filled with your background colour.</li>",
        "<li>Metadata in the WebP is dropped.</li>",
      ],
      faqs: [
        {
          q: "Will it lose quality?",
          aHtml:
            "<p>A little, like any re-save. At 85% a photo looks the same to the eye. If you need every pixel, convert to <a href=\"/webp-to-png/\">PNG</a> instead.</p>",
        },
        {
          q: "Why won't my computer open WebP files?",
          aHtml:
            "<p>WebP is common online because it's small, but plenty of desktop software is older than the format and can't read it. A JPG opens anywhere, and this page makes one without sending your image to a conversion site.</p>",
        },
        {
          q: "Do I have to trust a conversion site?",
          aHtml: "<p>Not here. The conversion runs in your browser, so the image never goes to a server. Turn off your Wi-Fi and it still converts.</p>",
        },
      ],
      related: ["webp-to-png", "png-to-jpg", "image-converter", "compress-image", "resize-image"],
      hub: "image-tools",
    },

    "webp-to-png": {
      id: "webp-to-png",
      family: "convert",
      mode: "webp-to-png",
      accept: "image/webp,.webp",
      actionLabel: "Convert to PNG",
      title: "WebP to PNG – Convert WebP Images to PNG, No Upload",
      metaDescription:
        "Convert WebP to PNG in your browser, keeping transparency. Got a WebP that nothing will open? Turn it into a PNG without uploading it anywhere.",
      heading: "WebP to PNG",
      subheading: "Turn WebP images into PNGs, keeping transparency.",
      introHtml: [
        "<p>Add your WebP files and download PNGs, with transparency kept, sharp edges still sharp, and nothing uploaded anywhere.</p>",
        "<p>Pick this one when the WebP is a logo, a diagram or a cut-out rather than a photo. PNG keeps the see-through parts and the crisp lines. For a photo, <a href=\"/webp-to-jpg/\">JPG</a> is the smaller choice, and you'll feel the difference.</p>",
      ],
      stepsHeading: "How to convert a WebP to PNG",
      steps: [
        "Choose your WebP files, or drag them onto the box.",
        "Press Convert to PNG.",
        "Download the files, or the zip if there are several.",
      ],
      notesHeading: "What carries over",
      notesHtml: [
        "<li>Your images never leave your device. Go offline once the page has loaded and it still works.</li>",
        "<li>See-through parts of the WebP stay see-through in the PNG.</li>",
        "<li>A PNG of a photo is bigger than the WebP it came from, sometimes by a lot.</li>",
        "<li>Metadata in the WebP is dropped.</li>",
      ],
      faqs: [
        {
          q: "Does it keep transparency?",
          aHtml: "<p>Yes, that's the point of this page. Transparent pixels stay transparent, so logos and cut-outs work in editors that don't like WebP.</p>",
        },
        {
          q: "Why is the PNG bigger than my WebP?",
          aHtml: "<p>WebP is heavily compressed and PNG keeps every pixel exactly, so photos grow. If all you need is a file that opens everywhere, <a href=\"/webp-to-jpg/\">JPG</a> stays much smaller.</p>",
        },
        {
          q: "Is anything sent to a server?",
          aHtml: "<p>No. The conversion runs in your browser. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["webp-to-jpg", "png-to-jpg", "image-converter", "resize-image", "crop-image"],
      hub: "image-tools",
    },

    "image-converter": {
      id: "image-converter",
      family: "convert",
      mode: "any",
      accept: "image/png,image/jpeg,image/webp,image/svg+xml,.png,.jpg,.jpeg,.webp,.svg",
      actionLabel: "Convert the images",
      title: "Image Converter – PNG, JPG, WebP and SVG, All in Your Browser",
      metaDescription:
        "Convert images between PNG, JPG and WebP, or turn SVG into any of them, without uploading anything. Mix formats in, pick one out, download a zip.",
      heading: "Image converter",
      subheading: "Any mix of images in, one format out.",
      introHtml: [
        "<p>Add any mix of PNG, JPG, WebP and SVG, pick an output format, and download everything converted, as a zip if you like. It runs in your browser. Nothing is uploaded.</p>",
        "<p>It's for the messy folder: someone sends a batch in four formats and you need them all the same. The single-purpose pages, like <a href=\"/png-to-jpg/\">PNG to JPG</a> and <a href=\"/webp-to-png/\">WebP to PNG</a>, do one pair each. This one does the lot.</p>",
      ],
      stepsHeading: "How to convert images",
      steps: [
        "Choose your image files, or drag them onto the box.",
        "Pick the output format: JPG, PNG or WebP.",
        "For JPG, set the quality and the background colour for transparent areas.",
        "Press Convert the images, then download the files or the zip.",
      ],
      notesHeading: "Things to know",
      notesHtml: [
        "<li>Your images never leave your device, however many you add. Go offline after the page loads and it still works.</li>",
        "<li>JPG has no transparency, so see-through parts are filled with the background colour you pick.</li>",
        "<li>An SVG is a drawing, not a photo. It's drawn at the size it declares (1024 pixels wide if it doesn't declare one) and saved in whichever format you chose.</li>",
        "<li>Phone photos come out the right way up, and the metadata, including location data, is dropped.</li>",
      ],
      faqs: [
        {
          q: "Which format should I choose?",
          aHtml:
            "<p>For photos, JPG, or WebP if you know where it's going will open it. For drawings, screenshots and anything with text or transparency, PNG. If it has to open absolutely everywhere, JPG or PNG.</p>",
        },
        {
          q: "Can I convert SVG to JPG?",
          aHtml:
            "<p>Yes. The drawing is rendered first, then saved as a JPG, with your background colour behind any see-through parts.</p>",
        },
        {
          q: "Is there a batch limit?",
          aHtml:
            "<p>Not from us. Past about 100 MB of images your device may run out of memory. You'll get a warning first, and converting in two batches is the fix.</p>",
        },
        {
          q: "Are my images uploaded, even in a big batch?",
          aHtml: "<p>No, whatever the batch size. The conversion runs in your browser. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["png-to-jpg", "jpg-to-png", "webp-to-jpg", "webp-to-png", "svg-to-png"],
      hub: "image-tools",
    },

    "svg-to-png": {
      id: "svg-to-png",
      family: "convert",
      mode: "svg-to-png",
      accept: "image/svg+xml,.svg",
      actionLabel: "Convert to PNG",
      title: "SVG to PNG – Turn SVG Drawings into PNG Images, No Upload",
      metaDescription:
        "Convert SVG to PNG in your browser, for apps that won't take a vector drawing. Nothing is uploaded and transparency is kept.",
      heading: "SVG to PNG",
      subheading: "Turn SVG drawings into PNG images, on your device.",
      introHtml: [
        "<p>An SVG is a set of drawing instructions, and some places only want the finished picture: certain editors, forms and chat apps. Add your SVG files and download PNGs, drawn on your device.</p>",
        "<p>Each drawing comes out at the size it declares, or 1024 pixels wide if it doesn't declare one. Your browser draws it at that full size, so the lines stay crisp.</p>",
      ],
      stepsHeading: "How to convert an SVG to PNG",
      steps: [
        "Choose your SVG files, or drag them onto the box.",
        "Press Convert to PNG.",
        "Download the images, or the zip if there are several.",
      ],
      notesHeading: "What to know about SVGs",
      notesHtml: [
        "<li>Your drawings never leave your device. The browser that shows an SVG is the one that converts it here, so it still works offline.</li>",
        "<li>See-through parts of the drawing stay see-through in the PNG.</li>",
        "<li>A PNG is a picture at one fixed size. Zoom in later and it goes blurry, which the SVG never did. If a drawing comes out small, that's the size it asked for.</li>",
        "<li>SVGs that pull in fonts or images from elsewhere on the web may not look right, because your browser draws them in isolation.</li>",
      ],
      faqs: [
        {
          q: "Can I choose the output size?",
          aHtml: "<p>Not yet. The drawing comes out at its own declared size, or 1024 pixels wide. Blowing the PNG up afterwards will blur it, so if you need a big one, raise the width and height in the SVG itself before converting.</p>",
        },
        {
          q: "Why is my SVG white instead of transparent?",
          aHtml:
            "<p>It shouldn't be. Transparent parts of the SVG stay transparent in the PNG. If a drawing looks white on a white page, it may have a white background drawn into it.</p>",
        },
        {
          q: "Does my SVG leave my computer?",
          aHtml: "<p>No. Your browser draws it and saves the PNG locally. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["image-converter", "webp-to-png", "png-to-jpg", "resize-image", "crop-image"],
      hub: "image-tools",
    },

    "resize-image": {
      id: "resize-image",
      family: "resize",
      mode: "",
      accept: "image/png,image/jpeg,image/webp,image/svg+xml,.png,.jpg,.jpeg,.webp,.svg",
      actionLabel: "Resize the images",
      title: "Resize Image – Make Images Smaller (or Bigger), No Upload",
      metaDescription:
        "Resize images in your browser: scale by percentage or fit a width and height, aspect ratio kept. No upload, no watermark, zip for batches.",
      heading: "Resize image",
      subheading: "Scale by percentage or fit a size, aspect ratio kept.",
      introHtml: [
        "<p>Add your images and either scale them by a percentage or fit them inside a maximum width and height. Portrait stays portrait and nothing gets stretched. Download the copies one by one or as a zip.</p>",
        "<p>Resizing happens in your browser, so nothing is uploaded. Your originals are never touched. You always get new copies.</p>",
      ],
      stepsHeading: "How to resize an image",
      steps: [
        "Choose your image files, or drag them onto the box.",
        "Pick how to resize: a percentage of the original, or a maximum width and height.",
        "Press Resize the images.",
        "Download the copies, or the zip if there are several.",
      ],
      notesHeading: "Before you resize",
      notesHtml: [
        "<li>Your images never leave your device. Resizing is done by your browser, so it still works with the Wi-Fi off.</li>",
        "<li>\"Fit within\" shrinks each image until it fits the box and keeps its shape. It never blows a small image up. The percentage option can, if you ask it to.</li>",
        "<li>Making an image bigger can't add detail. It just comes out softer.</li>",
        "<li>Phone photos come out the right way up, and metadata including location data is dropped from the copy.</li>",
        "<li>Images too big for a browser canvas (about 16.7 million pixels) get scaled down to fit, and you'll see a note when that happens.</li>",
      ],
      faqs: [
        {
          q: "How do I make an image smaller without losing quality?",
          aHtml:
            "<p>Shrinking costs very little quality. Keep the same format. For photos, JPG or WebP will shrink the file more than PNG, and the <a href=\"/compress-image/\">compress tool</a> can change the format and the quality in one go.</p>",
        },
        {
          q: "What size should I aim for?",
          aHtml:
            "<p>For the web, about the size it's shown at and no bigger. 1200 to 1920 pixels wide covers most full-width photos, and 600 to 800 suits pictures inside a page. Bigger files just load slower for no visible gain.</p>",
        },
        {
          q: "Can I resize a batch to the same dimensions?",
          aHtml:
            "<p>Sort of. Every image is fitted inside the same box, but portrait and landscape keep their own shapes, so they come out at different sizes within it. Nothing gets stretched to fill the box.</p>",
        },
        {
          q: "Do my photos go to a server to be resized?",
          aHtml: "<p>No. The resize happens in your browser. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["compress-image", "crop-image", "image-converter", "rotate-image", "jpg-to-pdf"],
      hub: "image-tools",
    },

    "compress-image": {
      id: "compress-image",
      family: "compress-image",
      mode: "",
      accept: "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp",
      actionLabel: "Compress the images",
      title: "Compress Image – Smaller JPG and WebP Files, in Your Browser",
      metaDescription:
        "Compress images in your browser: pick the quality, see the sizes before and after, keep the format or switch to JPG or WebP. Nothing is uploaded.",
      heading: "Compress image",
      subheading: "Smaller files, a quality you pick, sizes shown before you download.",
      introHtml: [
        "<p>Add your images, pick a quality, and download smaller copies. You see the before and after sizes first, so you know what you're getting. It all happens in your browser.</p>",
        "<p>Here's what to expect. JPG and WebP compress well, because that's their job. A PNG photo barely shrinks if it stays a PNG, so the real saving comes from switching it to JPG or WebP, and this tool lets you. If a result would come out bigger than what you gave it, you get the original back instead.</p>",
      ],
      stepsHeading: "How to compress an image",
      steps: [
        "Choose your image files, or drag them onto the box.",
        "Keep the original format, or switch to JPG or WebP. WebP usually gives the smallest files.",
        "Pick the quality. 75% is a good start for photos.",
        "Press Compress the images, check the sizes, then download.",
      ],
      notesHeading: "What you'll see",
      notesHtml: [
        "<li>Your images never leave your device. Compression runs in this tab, and it still works offline once the page has loaded.</li>",
        "<li>Turning a PNG photo into a JPG or WebP is where the big savings are, often more than half. Leaving it as a PNG saves little, and the sizes tell you straight away.</li>",
        "<li>Transparent areas turn into the background colour you pick when the output is JPG. WebP keeps transparency.</li>",
        "<li>Phone photos come out the right way up, and metadata including location data is dropped.</li>",
      ],
      faqs: [
        {
          q: "Why won't my PNG get smaller?",
          aHtml:
            "<p>PNG stores every pixel exactly, and a photo has little repeated detail for it to squeeze. The fix is to change the format. Switch the output to JPG or WebP and the same photo often drops by more than half.</p>",
        },
        {
          q: "What quality should I pick?",
          aHtml:
            "<p>75 to 85% for photos. They get much smaller and you'd need to look hard to see the difference. Below about 60% it starts to show, and screenshots with text show it sooner.</p>",
        },
        {
          q: "Is this lossless?",
          aHtml:
            "<p>No. JPG and WebP quality settings throw detail away on purpose, and the page shows you the saving it bought. If you need every pixel, use PNG output and live with the size.</p>",
        },
        {
          q: "Is the compression done on a server?",
          aHtml: "<p>No, in your browser. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["resize-image", "png-to-jpg", "jpg-to-png", "webp-to-jpg", "image-converter"],
      hub: "image-tools",
    },

    "rotate-image": {
      id: "rotate-image",
      family: "rotate-image",
      mode: "",
      accept: "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp",
      actionLabel: "Turn the images",
      title: "Rotate Image – Turn Photos by 90, 180, 270 or Flip, No Upload",
      metaDescription:
        "Rotate images in your browser: quarter turns, upside down, or flipped like a mirror. Fix sideways photos and selfies without uploading them anywhere.",
      heading: "Rotate image",
      subheading: "Quarter turns and mirror flips, on your device.",
      introHtml: [
        "<p>Add your images and turn them: 90, 180 or 270 degrees, or flip them like a mirror, which fixes selfies that came out backwards. You get new files. Your originals aren't touched.</p>",
        "<p>Sideways phone photos that carry a rotation tag are turned the right way up automatically before anything else. The buttons here are for the ones that don't.</p>",
      ],
      stepsHeading: "How to rotate an image",
      steps: [
        "Choose your image files, or drag them onto the box.",
        "Use the buttons on each card to turn or flip the ones that need it.",
        "Press Turn the images.",
        "Download the copies, or the zip if there are several.",
      ],
      notesHeading: "Before you turn",
      notesHtml: [
        "<li>Your images never leave your device. The turning happens in this tab, so there's no upload and no waiting on a server.</li>",
        "<li>Quarter turns keep every pixel. Nothing is stretched or cropped.</li>",
        "<li>Photos with a rotation tag come out upright, and your buttons add a real turn on top of that.</li>",
        "<li>Saving strips the metadata, including where a photo was taken. A JPG is recompressed once at high quality; PNG and WebP stay exact.</li>",
      ],
      faqs: [
        {
          q: "How do I fix a mirrored selfie?",
          aHtml:
            "<p>Press the mirror button on the file's card to flip it horizontally. The other flip button turns it upside down instead.</p>",
        },
        {
          q: "Does rotating a JPG lose quality?",
          aHtml:
            "<p>A tiny bit. A JPG gets recompressed when it's saved, so a quarter turn means one extra pass at high quality. Most editors do the same unless they use a special lossless trick, and at 92% you won't see it.</p>",
        },
        {
          q: "Can I turn several photos different ways?",
          aHtml:
            "<p>Yes. Put them all in, use the buttons on the cards that need it, and press Turn the images. Each photo keeps its own turn.</p>",
        },
        {
          q: "Where do the turned photos go?",
          aHtml: "<p>Back to you as a download, and nowhere else. The turns happen in your browser. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["resize-image", "crop-image", "png-to-jpg", "image-converter", "jpg-to-pdf"],
      hub: "image-tools",
    },

    "crop-image": {
      id: "crop-image",
      family: "crop",
      mode: "",
      accept: "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp",
      actionLabel: "Crop the image",
      title: "Crop Image – Cut Edges Off a Photo, in Your Browser",
      metaDescription:
        "Crop images in your browser: drag a box over the photo or type the pixels to cut, then download the trimmed copy. Nothing is uploaded.",
      heading: "Crop image",
      subheading: "Draw a box, keep the good part.",
      introHtml: [
        "<p>Add an image, drag a box over the part you want to keep (or type how many pixels to cut from each edge), and download the cropped copy. It happens in your browser. The original is never touched or uploaded.</p>",
        "<p>It's the fix for photos with too much edge: the scenery behind the subject, the desk around a document, the stranger at the side of the group shot.</p>",
      ],
      stepsHeading: "How to crop an image",
      steps: [
        "Choose an image.",
        "Drag on the picture to draw the crop, or type the pixels to cut from each edge.",
        "Adjust it. The arrow keys nudge the box when it's selected.",
        "Press Crop the image, then download the copy.",
      ],
      notesHeading: "Before you crop",
      notesHtml: [
        "<li>Your image never leaves your device. The crop is made in this tab, and it still works offline once the page has loaded.</li>",
        "<li>Cropping cuts pixels away. It doesn't stretch what's left, so the part you keep stays sharp.</li>",
        "<li>Phone photos show the right way up, and metadata including location data is dropped from the copy.</li>",
        "<li>It's one image at a time, so the box is always the thing you're adjusting. For a batch, crop each one and download as you go.</li>",
      ],
      faqs: [
        {
          q: "How do I crop to an exact size?",
          aHtml:
            "<p>Drag roughly, then type the pixels to cut from each edge. The numbers update as you drag, and the output size shows under the picture. If you need a specific width and height, crop first and then scale the result with the <a href=\"/resize-image/\">resize tool</a>.</p>",
        },
        {
          q: "Can I crop several images the same way?",
          aHtml:
            "<p>Not yet. It's one image at a time, because each photo needs its own box. If you often need the same trim on a whole batch, <a href=\"/contact/\">tell us</a>.</p>",
        },
        {
          q: "Does cropping make the file smaller?",
          aHtml:
            "<p>Usually a little, since there are fewer pixels to store. For a real cut in size, run the result through the <a href=\"/compress-image/\">compress tool</a>.</p>",
        },
        {
          q: "Is the photo sent anywhere?",
          aHtml: "<p>No. The crop happens in your browser. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["resize-image", "rotate-image", "compress-image", "png-to-jpg", "image-converter"],
      hub: "image-tools",
    },

    "compress-pdf": {
      id: "compress-pdf",
      family: "compress",
      mode: "",
      accept: "application/pdf,.pdf",
      actionLabel: "Compress the PDF",
      title: "Compress PDF – Smaller PDFs, in Your Browser",
      metaDescription:
        "Compress a PDF in your browser with no upload. Keep the text for a safe tidy-up, or turn pages into images for scans. You see the sizes first.",
      heading: "Compress PDF",
      subheading: "Two ways to shrink a PDF. You pick the trade-off.",
      introHtml: [
        "<p>Making a PDF smaller always costs something, so this tool gives you both options and says what each one costs.</p>",
        "<p><strong>Keep text.</strong> A lossless tidy-up: metadata dropped, the file repacked more tightly. Every page looks identical and the text stays selectable and searchable. It's the default, and it can save a lot. PDFs made by a browser often shrink by a third or more. PDFs that were already tidy hardly change.</p>",
        "<p><strong>Text becomes images.</strong> Each page is redrawn as a photo at a quality you choose. That can shrink a scan a lot, but the text stops being selectable and searchable for good. On a PDF that's mostly real text it usually makes the file bigger, and if it does you get your original back instead of something worse.</p>",
      ],
      stepsHeading: "How to compress a PDF",
      steps: [
        "Choose your PDF, or drag it onto the box.",
        "Leave the mode on \"keep text\", or pick \"text becomes images\" for a scan.",
        "Press Compress the PDF.",
        "Look at the before and after sizes, then download the result.",
      ],
      notesHeading: "Before you compress",
      notesHtml: [
        "<li>Your PDF never leaves your device. Both modes run in your browser, and both still work offline once the page has loaded.</li>",
        "<li>You see the before and after sizes, and the percentage saved, before you download anything.</li>",
        "<li>If a mode would make the file bigger, you get your original back, untouched.</li>",
        "<li>Password-protected PDFs can't be compressed, and the tool says so.</li>",
      ],
      faqs: [
        {
          q: "Which mode should I use?",
          aHtml:
            "<p>Start with the default, keep text. Switch to \"text becomes images\" only for scans, meaning PDFs that are really photos of pages. A scan has no real text to lose, so you give up nothing. If you need to copy or search the text, stay on keep text.</p>",
        },
        {
          q: "Why did my PDF barely shrink?",
          aHtml:
            "<p>It was probably already well packed. Keep text tidies and repacks the file, but it can't squeeze images that are already compressed. If a PDF is heavy because of big photos, a lossless tidy-up has little to work with. You could try the other mode, once you've decided whether you can live without selectable text.</p>",
        },
        {
          q: "Does compressing send my PDF anywhere?",
          aHtml: "<p>No. The compression happens in your browser. Turn off your Wi-Fi after the page loads and it still works.</p>",
        },
      ],
      related: ["merge-pdf", "split-pdf", "pdf-to-jpg", "jpg-to-pdf", "delete-pdf-pages"],
      hub: "pdf-tools",
    },
  },

  hubs: {
    "pdf-tools": {
      id: "pdf-tools",
      title: "All PDF Tools – Convert, Merge, Split, Rotate and Compress",
      metaDescription:
        "Every PDF tool in one place: convert to and from PDF, merge, split, rotate, delete pages and compress. Free, in your browser, no uploads.",
      heading: "PDF tools",
      subheading: "Everything runs on your device. No uploads, no sign-up, no watermarks.",
      introHtml: [
        "<p>Each tool does one job, in your browser. Your files never leave your device. Load any page, turn off your Wi-Fi, and it still works.</p>",
        "<p>Convert <a href=\"/jpg-to-pdf/\">JPG to PDF</a>, <a href=\"/png-to-pdf/\">PNG to PDF</a> or any mix of images. Turn <a href=\"/pdf-to-jpg/\">PDF pages into JPG</a> or <a href=\"/pdf-to-png/\">PNG</a> images. <a href=\"/merge-pdf/\">Merge</a> files in order, <a href=\"/split-pdf/\">split</a> them by page or range, <a href=\"/rotate-pdf/\">rotate</a> sideways scans, delete pages, or pull pages out in a new order with split. And shrink a file with the <a href=\"/compress-pdf/\">compress tool</a>, which tells you what each mode costs before you pick one.</p>",
        "<p>Password-protected PDFs get a clear message instead of a mystery failure. Past about 100 MB or 300 pages you get a warning before your browser runs out of memory.</p>",
      ],
      toolIds: [
        "jpg-to-pdf",
        "image-to-pdf",
        "png-to-pdf",
        "pdf-to-jpg",
        "pdf-to-png",
        "merge-pdf",
        "split-pdf",
        "rotate-pdf",
        "delete-pdf-pages",
        "compress-pdf",
      ],
    },
    "image-tools": {
      id: "image-tools",
      title: "All Image Tools – Convert, Resize, Compress and Rotate",
      metaDescription:
        "Every image tool in one place: convert between PNG, JPG and WebP, resize, compress, rotate and crop. Free, in your browser, no uploads.",
      heading: "Image tools",
      subheading: "Everything runs on your device. No uploads, no sign-up, no watermarks.",
      introHtml: [
        "<p>Each tool does one job, in your browser. Your images never leave your device. Load any page, turn off your Wi-Fi, and it still works.</p>",
        "<p>Convert <a href=\"/png-to-jpg/\">PNG to JPG</a>, <a href=\"/webp-to-jpg/\">WebP to JPG</a>, WebP to PNG or <a href=\"/svg-to-png/\">SVG to PNG</a>, or throw any mix at the <a href=\"/image-converter/\">image converter</a>. <a href=\"/resize-image/\">Resize</a> by percentage or to fit a size without stretching. <a href=\"/compress-image/\">Compress</a> JPG and WebP (a PNG needs a format switch to shrink, and that page explains why). <a href=\"/rotate-image/\">Turn</a> photos by 90, 180 or 270 degrees, flip mirrored selfies, and <a href=\"/crop-image/\">crop</a> with a drag or typed numbers.</p>",
        "<p>Phone photos come out the right way up, re-saving strips the location data, and a batch downloads as one zip.</p>",
      ],
      toolIds: [
        "resize-image",
        "png-to-jpg",
        "jpg-to-png",
        "image-converter",
        "svg-to-png",
        "webp-to-png",
        "webp-to-jpg",
        "compress-image",
        "rotate-image",
        "crop-image",
      ],
    },
  },

  converter: {
    id: "pdf-converter",
    title: "PDF Converter – What Converts in Your Browser, and What Doesn't",
    metaDescription:
      "What a browser can convert a PDF to and from with no upload, plus the jobs that need a server, which we don't do.",
    heading: "PDF converter",
    subheading: "What a browser can convert, and what it can't.",
    introHtml: [
      "<p>Search for \"pdf converter\" and every site promises everything. Here's how it really splits. Some conversions work well in a browser, on your device, with no upload. Others need heavy software on a server, so a site offering them free is taking your file to do the job, and the results are often poor.</p>",
      "<p>We only do the first kind. This page lists every conversion we do, and names the ones we leave out.</p>",
    ],
    canDoHeading: "Conversions that run in your browser",
    canDo: [
      { toolId: "jpg-to-pdf", line: "JPG photos become PDF pages, in order. Upright photos go in untouched." },
      { toolId: "png-to-pdf", line: "PNG screenshots and scans become PDF pages, and text stays sharp." },
      { toolId: "image-to-pdf", line: "JPG, PNG and WebP together, mixed, in any order." },
      { toolId: "pdf-to-jpg", line: "Every page of a PDF as a JPG, at screen resolution or double that." },
      { toolId: "pdf-to-png", line: "Every page as a PNG, for sharp text." },
      { toolId: "merge-pdf", line: "Several PDFs into one, in the order you set." },
      { toolId: "split-pdf", line: "A PDF into one file per page, or just the pages you choose." },
      { toolId: "rotate-pdf", line: "Pages turned 90, 180 or 270 degrees, saved the proper way." },
      { toolId: "delete-pdf-pages", line: "Pages removed, the rest untouched." },
      { toolId: "compress-pdf", line: "A smaller PDF, with the trade-off spelled out before you choose." },
    ],
    cantDoHeading: "What we don't do, and why",
    cantDoHtml: [
      "<li><strong>PDF to Word.</strong> A PDF records where each bit of text sits on the page, not sentences and paragraphs. Turning that back into a Word document is guesswork, and good guesses need heavy software and your file on a server. We'd rather say no than do it badly.</li>",
      "<li><strong>Word to PDF.</strong> Your browser can't read a Word file faithfully. Use Word's own \"Save as PDF\" instead. It beats any converter, and it's already on your machine.</li>",
      "<li><strong>Scanned PDF to text (OCR).</strong> Reading text out of a photo of a page takes a big model, and the ones that fit in a browser aren't good enough yet. We won't send your file to someone else's server to get around that.</li>",
      "<li><strong>Password removal.</strong> A password on a PDF is there to keep people out. A tool that strips it without the password is a lockpick, not a converter, and we won't build one. If it's your own file and you know the password, open it, then print it to a new PDF.</li>",
      "<li><strong>Editing PDF content.</strong> Changing the words inside a PDF means rebuilding the file, which is a different job from converting it, and an easy way to quietly mangle a document.</li>",
    ],
    faqs: [
      {
        q: "Which converter should I use for Word?",
        aHtml:
          "<p>Word or Google Docs themselves. \"Save as PDF\" in Word, or \"Download as PDF\" in Docs. Nothing else matches their fidelity, and you've already got them.</p>",
      },
      {
        q: "Why do other sites do all this for free?",
        aHtml:
          "<p>Because they run the conversion on their own servers, which means your file has to get there. Most pay for those servers with ads or paid plans. For a public form, that's probably fine. For a contract or a scan of your passport, think twice. Ours run in your browser. Load the page, turn off your Wi-Fi, and they still work.</p>",
      },
    ],
  },

  fixed: {
    about: {
      title: "About PDF Tools Nerd",
      description: "Why PDF Tools Nerd runs every tool in your browser, and what that means for your files.",
      heading: "About",
      subheading: "Small tools that never touch a server.",
      body: `<p>PDF Tools Nerd is a set of PDF and image tools that run in your browser. No account, no upload, no watermark, no "free for three files". There's no server doing the work, so there's nothing to charge you for.</p>
<p>Most PDF sites work the other way. Your file goes to their servers, gets processed somewhere you can't see, and comes back. That's convenient, and fine for a public document. But plenty of PDFs are private: contracts, scans of IDs, medical letters, other people's forms. For those, a tool that can't upload is the only kind worth using.</p>
<p>So everything here runs on your device, and that has a cost. A browser only has so much memory, so we warn you about very large files instead of pretending there's no limit. And some jobs (Word, OCR, password removal) can't be done well in a browser, so we don't pretend to do those either.</p>
<p>The site is made by one person: small, fast pages with nothing that follows you around. If a tool is wrong or missing, <a href="/contact/">tell us</a>.</p>
<h2>Open source</h2>
<p>The code is public and MIT licensed, so you can read exactly what runs on your files instead of taking our word for it. {{@sourceLinks}}</p>
<p>It's plain static files, so you can also run your own copy on your own machine or network and never use ours. The <a href="/privacy/">privacy page</a> lists the ways to check the "never leaves your device" claim.</p>`,
    },
    contact: {
      title: "Contact PDF Tools Nerd",
      description: "Report a broken tool, a wrong result or a missing conversion. Email the address on this page.",
      heading: "Contact",
      subheading: "Broken tool, wrong result, missing conversion? Tell us.",
      body: `<p>Useful things to tell us:</p>
<ul>
<li>a tool that failed on your file (roughly what the file was, and what the message said);</li>
<li>a result that looked wrong, which matters most, because people trust these tools;</li>
<li>a conversion you expected that isn't here, especially if another site does it badly.</li>
</ul>
<p>Get in touch: {{@email}}. We read everything but can't promise a reply to every message. The <a href="/privacy/">privacy policy</a> says what happens to your email: we read it and keep it so we can reply, and that's all.</p>`,
    },
    privacy: {
      title: "Privacy Policy – PDF Tools Nerd",
      description: "What PDF Tools Nerd does and doesn't do with your files and your visits. Short version: your files never leave your device, and we only count page views.",
      heading: "Privacy policy",
      subheading: "Your files never leave your device. Here's the detail.",
      body: `<p><strong>The short version:</strong> your files are processed by your browser, on your device. They're never uploaded to us or to anyone else. {{@analyticsShort}}</p>
<h2>How to check for yourself</h2>
<p>Don't take our word for it. The site is open source, and each of these checks stands on its own:</p>
<ol>
<li><strong>Switch the network off.</strong> Load any tool page with your Wi-Fi on and give it a few seconds to finish: it fetches the tool's own code in the background while the page is idle. Then turn your Wi-Fi off, or pull the cable, and use the tool on your file. It still works, because the tool is part of the page you already loaded and there's no server to talk to.</li>
<li><strong>Watch the network tab.</strong> Open your browser's developer tools, go to the Network tab, clear it, and run a tool. You'll see no request carrying your file or anything from it. The only requests you may see are the tool's own code and pdf.js files loading from this site, and every one of them is a plain GET with no body.</li>
<li><strong>Read the policy your browser enforces.</strong> The page is sent with a Content-Security-Policy header that lets it connect only to this site (look at the response headers of the page in the Network tab, or run <code>curl -I</code> on it). Even a bug or a malicious change could not send a file to another host while that header is in place.</li>
<li><strong>Read the source.</strong> It's all at <a href="https://github.com/timchurchard/pdftoolsnerd" rel="noopener">github.com/timchurchard/pdftoolsnerd</a>, MIT licensed. A test fails the build if any tool code calls <code>fetch</code>, <code>XMLHttpRequest</code>, <code>WebSocket</code> or <code>sendBeacon</code>, or has a form that submits anywhere.</li>
<li><strong>Build it yourself.</strong> The build is designed to be repeatable: from the same commit and the same versions, you get the same files. The repository's <code>docs/VERIFY-PRIVACY.md</code> has the exact commands and says what has and hasn't been checked.</li>
<li><strong>Host it yourself.</strong> The site is plain static files, so you can run your own copy on your own machine or network and never use ours. <code>docs/SELF-HOSTING.md</code> explains how.</li>
</ol>
<h3>What these checks don't cover</h3>
<ul>
<li>The first load of a page needs the network, of course: that's how the page reaches you.</li>
<li>A few rare PDF features (some Asian-language fonts, and scans stored as JPEG 2000 or JBIG2) use a small decoder that's fetched from this site the first time a file needs it, so those need a connection once. Your file still isn't sent anywhere. If an ordinary file ever fails offline, that's a bug, so please <a href="/contact/">report it</a>.</li>
<li>Checks 1 to 3 look at the copy of the site you loaded, which is the copy a site could change at any time. Checks 4 to 6 are what let you be sure of the code itself.</li>
</ul>
<h2>What the tools do</h2>
<p>Each tool's code runs inside the page, in your browser. It reads the file you chose into your browser's memory, then offers the result back to you as a download. Your file is never transmitted. We can't see your files and we don't want to: we have no storage, no processing servers and no file logs.</p>
<h2>What this site collects</h2>
<ul>
{{@analyticsList}}
</ul>
<p>Whoever hosts a website sees what any host sees: your IP address and which pages you ask for. On pdftoolsnerd.com the host is Cloudflare, and their handling of that is covered by <a href="https://www.cloudflare.com/privacypolicy/" rel="noopener">Cloudflare's privacy policy</a>.</p>
<h2>Messages you send us</h2>
<p>If you email us, we read it and keep it so we can reply or fix what you reported. We don't add your address to any list.</p>
<h2>Changes</h2>
<p>If this policy changes, the date at the top changes with it. The promise about your files won't: they never leave your device.</p>`,
    },
    notFound: {
      title: "Page Not Found – PDF Tools Nerd",
      description: "That page doesn't exist. The PDF and image tools are all on the home page.",
      heading: "Page not found",
      subheading: "That page doesn't exist, but all the tools are one click away.",
    },
  },
};
