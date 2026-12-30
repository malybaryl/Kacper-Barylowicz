import type { Locale } from '../utils/paths';

export type EducationStatus = 'in_progress' | 'completed' | 'planned';

export interface EducationItem {
  id: string;
  institution: string;
  period: string;
  field: string;
  faculty?: string;
  degreeLine: string;
  status: EducationStatus;
  statusLabel: string;
  note: string;
}

export interface EducationContent {
  stageNumber: string;
  stageSlug: string;
  title: string;
  subtitle: string;
  items: EducationItem[];
}

export const EDUCATION_DATA: Record<Locale, EducationContent> = {
  pl: {
    stageNumber: '06',
    stageSlug: 'build',
    title: 'Edukacja',
    subtitle: 'Studia inżynierskie z informatyki, trwająca magisterka oraz planowane studia z zarządzania projektami IT.',
    items: [
      {
        id: 'us',
        institution: 'Uniwersytet Śląski w Katowicach',
        period: '2026 – 2027',
        field: 'Informatyka',
        faculty: 'Wydział Nauk Ścisłych i Technicznych',
        degreeLine: 'Studia magisterskie (II stopnia)',
        status: 'in_progress',
        statusLabel: 'W trakcie',
        note: 'Pogłębianie wiedzy z inżynierii oprogramowania, systemów rozproszonych i praktycznych metod AI.',
      },
      {
        id: 'polsl',
        institution: 'Politechnika Śląska',
        period: '2022 – 2026',
        field: 'Informatyka',
        faculty: 'Wydział Automatyki, Elektroniki i Informatyki',
        degreeLine: 'Studia inżynierskie (I stopnia)',
        status: 'completed',
        statusLabel: 'Ukończone · inż.',
        note: 'Podstawy algorytmiki, sieci komputerowych i inżynierii oprogramowania. Praca inżynierska dotyczyła platformy agentów AI typu Computer Use.',
      },
      {
        id: 'wsb',
        institution: 'Uniwersytet WSB Merito Chorzów',
        period: '2027 – 2030',
        field: 'Zarządzanie',
        faculty: 'Specjalność: Zarządzanie Projektami IT',
        degreeLine: 'Kolejny etap studiów',
        status: 'planned',
        statusLabel: 'Planowany kierunek',
        note: 'Planowane studia łączące zaplecze techniczne z zarządzaniem zespołami i projektami IT.',
      },
    ],
  },
  en: {
    stageNumber: '06',
    stageSlug: 'build',
    title: 'Education',
    subtitle: 'Computer Science B.Eng. degree, ongoing Master’s studies, and a planned IT Project Management track.',
    items: [
      {
        id: 'us',
        institution: 'University of Silesia in Katowice',
        period: '2026 – 2027',
        field: 'Computer Science',
        faculty: 'Faculty of Science and Technology',
        degreeLine: "Master's Degree (Second-Cycle)",
        status: 'in_progress',
        statusLabel: 'In progress',
        note: 'Expanding knowledge in software engineering, distributed systems, and applied AI.',
      },
      {
        id: 'polsl',
        institution: 'Silesian University of Technology',
        period: '2022 – 2026',
        field: 'Computer Science',
        faculty: 'Faculty of Automatic Control, Electronics, and Computer Science',
        degreeLine: "Bachelor of Engineering (B.Eng.)",
        status: 'completed',
        statusLabel: 'Completed · B.Eng.',
        note: 'Core foundations in algorithms, computer networks, and software engineering, finished with a B.Eng. thesis on AI Computer-Use agents.',
      },
      {
        id: 'wsb',
        institution: 'WSB Merito University Chorzów',
        period: '2027 – 2030',
        field: 'Management',
        faculty: 'Specialization: IT Project Management',
        degreeLine: 'Next academic milestone',
        status: 'planned',
        statusLabel: 'Planned Next Step',
        note: 'Planned next step to pair technical engineering experience with team and IT project management.',
      },
    ],
  },
};

export function getEducationData(locale: Locale): EducationContent {
  return EDUCATION_DATA[locale];
}
