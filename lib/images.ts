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
    src: u("photo-1550399105-c4db5fb85c18"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A tall stack of old cloth-bound books",
      te: "పాత పుస్తకాల ఎత్తైన దొంతర",
    },
  },
  readingLight: {
    src: u("photo-1506880018603-83d5b814b5a6"),
    width: 1200,
    height: 1500,
    alt: {
      en: "An open book held in afternoon light",
      te: "మధ్యాహ్నపు వెలుగులో తెరిచిన పుస్తకం",
    },
  },
  colourStack: {
    src: u("photo-1497633762265-9d179a990aa6"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A stack of textbooks with coloured covers",
      te: "రంగు కవర్ల పాఠ్యపుస్తకాల దొంతర",
    },
  },
  pages: {
    src: u("photo-1457369804613-52c61a468e7d"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Printed pages laid out side by side",
      te: "పక్కపక్కనే పరిచిన ముద్రిత పేజీలు",
    },
  },
  stationery: {
    src: u("photo-1456735190827-d1262f71b8a3"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A tray of pens, markers and sticky notes",
      te: "పెన్నులు, మార్కర్లు, స్టిక్కీ నోట్స్ ట్రే",
    },
  },
  notebookPen: {
    src: u("photo-1471107340929-a87cd0f5b5f3"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A ruled notebook with a fountain pen",
      te: "ఫౌంటెన్ పెన్‌తో రూల్డ్ నోట్‌బుక్",
    },
  },
  spiral: {
    src: u("photo-1531346878377-a5be20888e57"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A spiral notebook and a pen on a white desk",
      te: "తెల్లని టేబుల్‌పై స్పైరల్ నోట్‌బుక్, పెన్",
    },
  },
  notes: {
    src: u("photo-1517842645767-c639042777db"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Handwritten notes beside reading glasses",
      te: "కళ్లద్దాల పక్కన చేతిరాత నోట్స్",
    },
  },
  openBooks: {
    src: u("photo-1543002588-bfa74002ed7e"),
    width: 1200,
    height: 1500,
    alt: {
      en: "Open study books stacked on a table",
      te: "టేబుల్‌పై తెరిచిన చదువు పుస్తకాలు",
    },
  },
  coffeeBook: {
    src: u("photo-1544716278-ca5e3f4abd8c"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A novel open beside a cup of coffee",
      te: "కాఫీ కప్పు పక్కన తెరిచిన నవల",
    },
  },
  classroom: {
    src: u("photo-1503676260728-1c00da094a0b"),
    width: 1200,
    height: 1500,
    alt: {
      en: "An apple on a pile of school books",
      te: "స్కూల్ పుస్తకాలపై ఒక ఆపిల్",
    },
  },
  spines: {
    src: u("photo-1474932430478-367dbb6832c1"),
    width: 1200,
    height: 1500,
    alt: {
      en: "The spines of old hardback books",
      te: "పాత హార్డ్‌బ్యాక్ పుస్తకాల వెన్నెముకలు",
    },
  },
  shelfRow: {
    src: u("photo-1495446815901-a7297e633e8d"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A row of books standing on a shelf",
      te: "షెల్ఫ్‌పై వరుసగా పుస్తకాలు",
    },
  },
  shelfReach: {
    src: u("photo-1513475382585-d06e58bcb0e0"),
    width: 1200,
    height: 1500,
    alt: {
      en: "A hand taking a book from a shelf",
      te: "షెల్ఫ్ నుండి పుస్తకం తీస్తున్న చేయి",
    },
  },
} satisfies Record<string, Photo>;

export type PhotoName = keyof typeof photos;
