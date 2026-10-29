/**
 * CardioAI — Contributors Configuration
 * 
 * Contributor names and affiliations.
 * Affiliation displayed exactly as: "Student at Chandigarh University"
 */

export const CONTRIBUTORS = [
  {
    id: 1,
    name: "Shivansh Thakur",
    role: "Student at Chandigarh University",
    description: "Student at Chandigarh University",
    initials: "ST",
    gradient: "from-teal-500 to-cyan-600",
    textColor: "text-teal-700",
    bgColor: "bg-teal-50",
    borderColor: "border-teal-200",
  },
  {
    id: 2,
    name: "Japneet Kaur",
    role: "Student at Chandigarh University",
    description: "Student at Chandigarh University",
    initials: "JK",
    gradient: "from-purple-500 to-indigo-600",
    textColor: "text-purple-700",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
  },
  {
    id: 3,
    name: "Robin Singh",
    role: "Student at Chandigarh University",
    description: "Student at Chandigarh University",
    initials: "RS",
    gradient: "from-rose-500 to-pink-600",
    textColor: "text-rose-700",
    bgColor: "bg-rose-50",
    borderColor: "border-rose-200",
  },
];

export const ACKNOWLEDGEMENTS = [
  {
    category: "Dataset",
    icon: "Database",
    items: [
      {
        name: "UCI Heart Disease Dataset (Cleveland)",
        description:
          "The foundational dataset used to train the CardioAI risk estimation model, originally collected at the Cleveland Clinic Foundation.",
        link: "https://archive.ics.uci.edu/dataset/45/heart+disease",
        authors: "Janosi, A., Steinbrunn, W., Pfisterer, M., & Detrano, R.",
        year: "1988",
      },
    ],
  },
  {
    category: "Open-Source Libraries",
    icon: "Code2",
    items: [
      {
        name: "scikit-learn & NumPy",
        description: "Machine learning algorithms, continuous feature scaling, and model evaluation.",
        link: "https://scikit-learn.org/",
        year: "2024",
      },
      {
        name: "FastAPI",
        description: "High-performance Python web framework powering the CardioAI REST API.",
        link: "https://fastapi.tiangolo.com/",
        year: "2024",
      },
      {
        name: "React & Vite",
        description: "Frontend UI library and build tool for modern interactive interfaces.",
        link: "https://react.dev/",
        year: "2024",
      },
      {
        name: "Tailwind CSS",
        description: "Utility-first CSS framework used for all styling and layout.",
        link: "https://tailwindcss.com/",
        year: "2024",
      },
      {
        name: "Recharts",
        description: "Composable charting library used for data visualizations.",
        link: "https://recharts.org/",
        year: "2024",
      },
      {
        name: "Lucide React",
        description: "Clean, consistent medical and interface icon set.",
        link: "https://lucide.dev/",
        year: "2024",
      },
      {
        name: "PyMuPDF (fitz)",
        description: "PDF text extraction for digital medical report parsing.",
        link: "https://pymupdf.readthedocs.io/",
        year: "2024",
      },
      {
        name: "Windows on-device WinRT OCR & Pillow",
        description: "Local, zero-cloud image text recognition for ECG strips and report scans.",
        link: "https://learn.microsoft.com/en-us/uwp/api/windows.media.ocr",
        year: "2024",
      },
    ],
  },
  {
    category: "Research & Data Sources",
    icon: "BookOpen",
    items: [
      {
        name: "World Health Organization — Cardiovascular Diseases",
        description:
          "Global CVD statistics and epidemiological fact sheets used in the Statistics dashboard.",
        link: "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)",
        year: "2023",
      },
      {
        name: "ICMR — Indian Council of Medical Research",
        description:
          "India-specific cardiovascular disease data and health burden statistics.",
        link: "https://www.icmr.gov.in/",
        year: "2023",
      },
    ],
  },
];
