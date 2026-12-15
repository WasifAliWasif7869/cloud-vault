import type mongoose from "mongoose";

interface AncestorDocument {
  documentId: string;
  name: string;
  level: number;
}

export interface BreadcrumbAggregationResult {
  _id: mongoose.Types.ObjectId;
  documentId: string;
  name: string;
  ancestors: AncestorDocument[];
}
