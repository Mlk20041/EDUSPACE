import { createContext, useContext, useState, type ReactNode } from "react";
import { agentStudents, type AgentStudent } from "@/data/mockData";

export type OrgGroupe = {
  id: string;
  nom: string;
  capacite: number;
  etudiantIds: string[];
};

export type OrgSection = {
  id: string;
  nom: string;
  capacite: number;
  groupes: OrgGroupe[];
};

type OrganisationContextType = {
  sections: OrgSection[];
  setSections: React.Dispatch<React.SetStateAction<OrgSection[]>>;
  students: AgentStudent[];
  setStudents: React.Dispatch<React.SetStateAction<AgentStudent[]>>;
  getStudentSection: (studentId: string) => OrgSection | null;
  getStudentGroupe: (studentId: string) => OrgGroupe | null;
  assignStudentsRandomly: (sectionId: string) => void;
  allSectionNames: () => string[];
  allGroupeNames: () => string[];
};

const OrganisationContext = createContext<OrganisationContextType | null>(null);

export function OrganisationProvider({ children }: { children: ReactNode }) {
  const [sections, setSections] = useState<OrgSection[]>([]);
  const [students, setStudents] = useState<AgentStudent[]>(agentStudents);

  function getStudentSection(studentId: string): OrgSection | null {
    for (const sec of sections) {
      for (const grp of sec.groupes) {
        if (grp.etudiantIds.includes(studentId)) return sec;
      }
    }
    return null;
  }

  function getStudentGroupe(studentId: string): OrgGroupe | null {
    for (const sec of sections) {
      for (const grp of sec.groupes) {
        if (grp.etudiantIds.includes(studentId)) return grp;
      }
    }
    return null;
  }

  function assignStudentsRandomly(sectionId: string) {
    const section = sections.find(s => s.id === sectionId);
    if (!section || section.groupes.length === 0) return;

    // Collect all student IDs not yet assigned to any section
    const assignedIds = new Set(
      sections.flatMap(s => s.groupes.flatMap(g => g.etudiantIds))
    );
    const unassigned = students.filter(s => !assignedIds.has(s.id)).map(s => s.id);

    // Determine how many students this section can take
    const available = unassigned.slice(0, section.capacite);

    // Shuffle
    for (let i = available.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [available[i], available[j]] = [available[j], available[i]];
    }

    // Distribute among groups
    const groupCount = section.groupes.length;
    setSections(prev => prev.map(sec => {
      if (sec.id !== sectionId) return sec;
      const newGroupes = sec.groupes.map((grp, idx) => {
        const chunk = available.filter((_, i) => i % groupCount === idx);
        return { ...grp, etudiantIds: [...grp.etudiantIds, ...chunk] };
      });
      return { ...sec, groupes: newGroupes };
    }));
  }

  function allSectionNames() {
    return sections.map(s => s.nom);
  }

  function allGroupeNames() {
    return sections.flatMap(s => s.groupes.map(g => g.nom));
  }

  return (
    <OrganisationContext.Provider value={{
      sections, setSections,
      students, setStudents,
      getStudentSection, getStudentGroupe,
      assignStudentsRandomly,
      allSectionNames, allGroupeNames,
    }}>
      {children}
    </OrganisationContext.Provider>
  );
}

export function useOrganisation() {
  const ctx = useContext(OrganisationContext);
  if (!ctx) throw new Error("useOrganisation must be used inside OrganisationProvider");
  return ctx;
}
