import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AgentSidebar } from "@/components/AgentSidebar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Layers, Users, Plus, Trash2, X, CheckCircle, Shuffle,
  ChevronDown, ChevronRight, AlertCircle,
} from "lucide-react";
import { useOrganisation, type OrgSection, type OrgGroupe } from "@/context/OrganisationContext";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function OrganisationEtudiants() {
  const { sections, setSections, students, assignStudentsRandomly } = useOrganisation();

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [successMsg, setSuccessMsg] = useState("");

  // Add section state
  const [showAddSection, setShowAddSection] = useState(false);
  const [newSection, setNewSection] = useState({ nom: "", capacite: "" });

  // Add group state
  const [addingGroupToSection, setAddingGroupToSection] = useState<string | null>(null);
  const [newGroupe, setNewGroupe] = useState({ nom: "", capacite: "" });

  function flash(msg: string) {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 4000);
  }

  function toggleExpand(id: string) {
    setExpandedSections(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  function createSection() {
    if (!newSection.nom || !newSection.capacite) return;
    const cap = parseInt(newSection.capacite);
    if (isNaN(cap) || cap <= 0) return;
    const id = `sec-${Date.now()}`;
    const sec: OrgSection = { id, nom: newSection.nom, capacite: cap, groupes: [] };
    setSections(prev => [...prev, sec]);
    setExpandedSections(prev => new Set([...prev, id]));
    setNewSection({ nom: "", capacite: "" });
    setShowAddSection(false);
    flash(`Section "${sec.nom}" créée (capacité : ${cap} étudiants).`);
  }

  function deleteSection(id: string) {
    setSections(prev => prev.filter(s => s.id !== id));
  }

  function createGroupe(sectionId: string) {
    if (!newGroupe.nom || !newGroupe.capacite) return;
    const cap = parseInt(newGroupe.capacite);
    if (isNaN(cap) || cap <= 0) return;
    const grp: OrgGroupe = { id: `grp-${Date.now()}`, nom: newGroupe.nom, capacite: cap, etudiantIds: [] };
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, groupes: [...s.groupes, grp] } : s
    ));
    setNewGroupe({ nom: "", capacite: "" });
    setAddingGroupToSection(null);
    flash(`Groupe "${grp.nom}" ajouté.`);
  }

  function deleteGroupe(sectionId: string, groupeId: string) {
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, groupes: s.groupes.filter(g => g.id !== groupeId) } : s
    ));
  }

  function handleAssign(sectionId: string) {
    const sec = sections.find(s => s.id === sectionId);
    if (!sec || sec.groupes.length === 0) return;
    assignStudentsRandomly(sectionId);
    flash(`Étudiants répartis aléatoirement dans les groupes de "${sec.nom}".`);
  }

  // Stats
  const totalAssigned = sections.flatMap(s => s.groupes.flatMap(g => g.etudiantIds)).length;
  const totalUnassigned = students.length - totalAssigned;

  return (
    <div className="flex min-h-screen bg-background">
      <AgentSidebar />
      <main className="flex-1 p-7 overflow-auto">
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-4xl mx-auto space-y-6">

          {/* Header */}
          <motion.div variants={item} className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold">Organisation des étudiants</h1>
              <p className="text-muted-foreground mt-1">
                Créez les sections et groupes, puis répartissez automatiquement les étudiants.
              </p>
            </div>
            <Button className="gap-2" size="sm" onClick={() => setShowAddSection(true)}>
              <Plus className="w-4 h-4" />Créer une section
            </Button>
          </motion.div>

          {/* Success banner */}
          <AnimatePresence>
            {successMsg && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="flex items-center gap-2.5 p-3 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800">
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />{successMsg}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stats */}
          <motion.div variants={item} className="grid grid-cols-3 gap-4">
            {[
              { label: "Sections créées", value: sections.length, color: "text-violet-700", bg: "bg-violet-50 border-violet-200" },
              { label: "Groupes créés", value: sections.flatMap(s => s.groupes).length, color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
              { label: "Étudiants non affectés", value: totalUnassigned, color: totalUnassigned > 0 ? "text-amber-700" : "text-green-700", bg: totalUnassigned > 0 ? "bg-amber-50 border-amber-200" : "bg-green-50 border-green-200" },
            ].map(stat => (
              <Card key={stat.label} className={`p-4 border ${stat.bg}`}>
                <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </Card>
            ))}
          </motion.div>

          {/* Empty state */}
          {sections.length === 0 && (
            <motion.div variants={item}>
              <Card className="p-12 text-center border-dashed">
                <Layers className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="font-semibold text-muted-foreground">Aucune section créée</p>
                <p className="text-sm text-muted-foreground mt-1 mb-4">
                  Commencez par créer une section (ex : Section 1, 200 étudiants), puis ajoutez des groupes.
                </p>
                <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowAddSection(true)}>
                  <Plus className="w-4 h-4" />Créer la première section
                </Button>
              </Card>
            </motion.div>
          )}

          {/* Sections list */}
          <div className="space-y-4">
            {sections.map(sec => {
              const expanded = expandedSections.has(sec.id);
              const assignedCount = sec.groupes.flatMap(g => g.etudiantIds).length;
              const canAssign = sec.groupes.length > 0;
              return (
                <motion.div key={sec.id} variants={item}>
                  <Card className="overflow-hidden">
                    {/* Section header */}
                    <div
                      className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-muted/10 transition-colors"
                      onClick={() => toggleExpand(sec.id)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center">
                          <Layers className="w-4 h-4 text-violet-700" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-base">{sec.nom}</span>
                            <Badge className="text-xs bg-violet-100 text-violet-700 border-violet-200">
                              {sec.groupes.length} groupe{sec.groupes.length !== 1 ? "s" : ""}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Capacité : {sec.capacite} étudiants · {assignedCount} affecté{assignedCount !== 1 ? "s" : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {canAssign && (
                          <Button size="sm" variant="outline" className="gap-1.5 text-xs border-blue-300 text-blue-700 hover:bg-blue-50"
                            onClick={e => { e.stopPropagation(); handleAssign(sec.id); }}>
                            <Shuffle className="w-3.5 h-3.5" />Répartir aléatoirement
                          </Button>
                        )}
                        <Button size="sm" variant="outline" className="gap-1.5 text-xs"
                          onClick={e => { e.stopPropagation(); setAddingGroupToSection(sec.id); setNewGroupe({ nom: "", capacite: "" }); }}>
                          <Plus className="w-3.5 h-3.5" />Ajouter un groupe
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                          onClick={e => { e.stopPropagation(); deleteSection(sec.id); }}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                        {expanded
                          ? <ChevronDown className="w-4 h-4 text-muted-foreground" />
                          : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>

                    {/* Add groupe inline form */}
                    <AnimatePresence>
                      {addingGroupToSection === sec.id && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden border-t border-border/50">
                          <div className="p-4 bg-muted/10 flex flex-wrap items-end gap-3">
                            <div className="flex-1 min-w-[160px]">
                              <label className="text-xs font-medium text-muted-foreground block mb-1">Nom du groupe *</label>
                              <Input placeholder="ex: Groupe 1" value={newGroupe.nom}
                                onChange={e => setNewGroupe(p => ({ ...p, nom: e.target.value }))} className="h-9 text-sm" />
                            </div>
                            <div className="w-40">
                              <label className="text-xs font-medium text-muted-foreground block mb-1">Capacité approximative *</label>
                              <Input type="number" placeholder="ex: 45" value={newGroupe.capacite}
                                onChange={e => setNewGroupe(p => ({ ...p, capacite: e.target.value }))} className="h-9 text-sm" />
                            </div>
                            <Button size="sm" className="h-9" disabled={!newGroupe.nom || !newGroupe.capacite} onClick={() => createGroupe(sec.id)}>
                              Créer
                            </Button>
                            <Button size="sm" variant="ghost" className="h-9 px-2" onClick={() => setAddingGroupToSection(null)}>
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Groupes */}
                    <AnimatePresence>
                      {expanded && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden">
                          {sec.groupes.length === 0 ? (
                            <div className="p-6 text-center border-t border-border/40">
                              <Users className="w-7 h-7 text-muted-foreground/30 mx-auto mb-2" />
                              <p className="text-sm text-muted-foreground">Aucun groupe. Cliquez « Ajouter un groupe ».</p>
                            </div>
                          ) : (
                            <div className="border-t border-border/40">
                              <table className="w-full text-sm">
                                <thead className="bg-muted/30">
                                  <tr>
                                    <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground">Groupe</th>
                                    <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Capacité</th>
                                    <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Étudiants affectés</th>
                                    <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Remplissage</th>
                                    <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {sec.groupes.map(grp => {
                                    const pct = Math.round((grp.etudiantIds.length / Math.max(grp.capacite, 1)) * 100);
                                    return (
                                      <tr key={grp.id} className="border-t border-border/30 hover:bg-muted/10 transition-colors">
                                        <td className="px-5 py-3 font-semibold flex items-center gap-2">
                                          <Users className="w-3.5 h-3.5 text-blue-500" />{grp.nom}
                                        </td>
                                        <td className="px-4 py-3 text-center text-muted-foreground">{grp.capacite}</td>
                                        <td className="px-4 py-3 text-center font-semibold">{grp.etudiantIds.length}</td>
                                        <td className="px-4 py-3 text-center">
                                          <div className="flex items-center gap-2 justify-center">
                                            <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                                              <div className={`h-full rounded-full transition-all ${pct > 100 ? "bg-red-500" : pct >= 80 ? "bg-green-500" : "bg-blue-400"}`}
                                                style={{ width: `${Math.min(pct, 100)}%` }} />
                                            </div>
                                            <span className="text-xs text-muted-foreground">{pct}%</span>
                                          </div>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                                            onClick={() => deleteGroupe(sec.id, grp.id)}>
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </Button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>

                              {!canAssign && (
                                <div className="px-5 py-3 border-t border-border/30 flex items-center gap-2 text-xs text-amber-700 bg-amber-50">
                                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                                  Ajoutez au moins un groupe pour pouvoir répartir les étudiants.
                                </div>
                              )}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              );
            })}
          </div>

        </motion.div>
      </main>

      {/* Add section modal */}
      <AnimatePresence>
        {showAddSection && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}>
              <Card className="p-6 w-full max-w-md">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="font-bold text-base">Créer une section</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Définissez le nom et la capacité totale.</p>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setShowAddSection(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground block mb-1">Nom de la section *</label>
                    <Input placeholder="ex: Section 1" value={newSection.nom}
                      onChange={e => setNewSection(p => ({ ...p, nom: e.target.value }))} className="h-9 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground block mb-1">
                      Capacité (nombre d'étudiants) *
                    </label>
                    <Input type="number" placeholder="ex: 200" value={newSection.capacite}
                      onChange={e => setNewSection(p => ({ ...p, capacite: e.target.value }))} className="h-9 text-sm" />
                    <p className="text-xs text-muted-foreground mt-1">
                      Nombre maximum d'étudiants dans cette section (peut être approximatif).
                    </p>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
                    <p className="font-medium mb-1">Étapes suivantes</p>
                    <ol className="list-decimal list-inside space-y-0.5 text-blue-600">
                      <li>Créer la section</li>
                      <li>Ajouter les groupes (ex: 4 groupes, ~45 étudiants chacun)</li>
                      <li>Cliquer « Répartir aléatoirement » pour affecter les étudiants</li>
                    </ol>
                  </div>
                </div>
                <div className="flex gap-3 mt-5">
                  <Button variant="outline" className="flex-1" onClick={() => setShowAddSection(false)}>Annuler</Button>
                  <Button className="flex-1" disabled={!newSection.nom || !newSection.capacite} onClick={createSection}>
                    Créer la section
                  </Button>
                </div>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
