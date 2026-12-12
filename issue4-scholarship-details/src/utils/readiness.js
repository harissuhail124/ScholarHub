import catalog from "../data/documents.json";

// Readiness = weight of documents you have / weight of documents needed (0-100)
export function readiness(docIds, myDocs) {
  let total = 0;
  let have = 0;

  docIds.forEach((id) => {
    const doc = catalog.find((d) => d.id === id);
    if (!doc) return;
    total += doc.weight;
    if (myDocs[id]) have += doc.weight;
  });

  return total === 0 ? 0 : Math.round((have / total) * 100);
}

export function documentLabel(id) {
  const doc = catalog.find((d) => d.id === id);
  return doc ? doc.label : id;
}
