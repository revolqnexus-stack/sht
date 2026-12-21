/**
 * Placeholder photography from Unsplash (free to use under the Unsplash
 * License; attribution not required). TODO_CONTENT: replace with the shop's
 * own photographs (Open Question 10). Captions describe the subject only and
 * never claim to show the shop.
 */
export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: { en: string; te: string };
};

const u = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

export const photos = {
  oldBooks: {
    src: u("photo-1491841573634-28140fc7ced7"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A stack of old leather-bound books",
      te: "పాత తోలు బైండింగ్ పుస్తకాల దొంతర",
    },
  },
  readingLight: {
    src: u("photo-1481627834876-b7833e8f5570"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Long library shelves under warm lamps",
      te: "వెచ్చని దీపాల కింద పొడవైన పుస్తకాల అరలు",
    },
  },
  colourStack: {
    src: u("photo-1533669955142-6a73332af4db"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Rows of colourful book spines",
      te: "రంగురంగుల పుస్తకాల వెన్నెముకలు",
    },
  },
  pages: {
    src: u("photo-1456513080510-7bf3a84b82f8"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Open books and notes on a study desk",
      te: "చదువు టేబుల్‌పై తెరిచిన పుస్తకాలు, నోట్స్",
    },
  },
  stationery: {
    src: u("photo-1452860606245-08befc0ff44b"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Tape, scissors and stationery on a desk",
      te: "టేబుల్‌పై టేప్, కత్తెర, స్టేషనరీ",
    },
  },
  notebookPen: {
    src: u("photo-1517971071642-34a2d3ecc9cd"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A hand writing in a notebook",
      te: "నోట్‌బుక్‌లో రాస్తున్న చేయి",
    },
  },
  spiral: {
    src: u("photo-1544377193-33dcf4d68fb5"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Ruled pages and a pen",
      te: "రూల్డ్ పేజీలు, పెన్",
    },
  },
  notes: {
    src: u("photo-1455390582262-044cdead277a"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A fountain pen writing on paper",
      te: "కాగితంపై రాస్తున్న ఫౌంటెన్ పెన్",
    },
  },
  openBooks: {
    src: u("photo-1503676382389-4809596d5290"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A student carrying books",
      te: "పుస్తకాలు పట్టుకున్న విద్యార్థి",
    },
  },
  coffeeBook: {
    src: u("photo-1521587760476-6c12a4b040da"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Wooden shelves full of books",
      te: "పుస్తకాలతో నిండిన చెక్క అరలు",
    },
  },
  classroom: {
    src: u("photo-1588072432836-e10032774350"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Children working in a classroom",
      te: "తరగతి గదిలో చదువుతున్న పిల్లలు",
    },
  },
  spines: {
    src: u("photo-1535905557558-afc4877a26fc"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A library ladder against tall shelves",
      te: "ఎత్తైన అరల పక్కన లైబ్రరీ నిచ్చెన",
    },
  },
  shelfRow: {
    src: u("photo-1526243741027-444d633d7365"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Bookshop shelves stacked with titles",
      te: "పుస్తకాల షాపు అరలు",
    },
  },
  shelfReach: {
    src: u("photo-1507842217343-583bb7270b66"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A warm wall of bookshelves",
      te: "పుస్తకాల అరల గోడ",
    },
  },
} satisfies Record<string, Photo>;

export type PhotoName = keyof typeof photos;
