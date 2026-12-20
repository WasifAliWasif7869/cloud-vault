import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as documentsController from "./documents.controller.js";
import * as documentsSchema from "./documents.schema.js";

export const documentsRouter: Router = Router();

documentsRouter.post(
  "/initiate",
  validateSchema(documentsSchema.initiateUploadSchema),
  documentsController.initiateUpload,
);
documentsRouter.post(
  "/sign-parts/:id",
  validateSchema(documentsSchema.signUploadPartsSchema),
  documentsController.signUploadParts,
);
documentsRouter.post(
  "/stitch/:id",
  validateSchema(documentsSchema.stitchDocumentSchema),
  documentsController.stitchDocument,
);
documentsRouter.delete("/terminate-upload/:id/", documentsController.terminateUpload);
documentsRouter.post(
  "/create-folder",
  validateSchema(documentsSchema.newFolderSchema),
  documentsController.createFolder,
);
documentsRouter.patch(
  "/rename/:documentId",
  validateSchema(documentsSchema.renameDocumentSchema),
  documentsController.renameDocument,
);
documentsRouter.patch(
  "/move",
  validateSchema(documentsSchema.moveDocumentsSchema),
  documentsController.moveDocumentsToFolder,
);
documentsRouter.post(
  "/zip/plan",
  validateSchema(documentsSchema.zipDocumentsSchema),
  documentsController.createDocumentsZipPlan,
);
documentsRouter.post(
  "/zip/download",
  validateSchema(documentsSchema.zipRangeSchema),
  documentsController.downloadDocumentsZipRange,
);
documentsRouter.delete("/trash/:documentId", documentsController.trashDocument);
documentsRouter.delete("/hard-delete/:documentId", documentsController.hardDeleteDocument);
documentsRouter.patch("/restore/:documentId", documentsController.restoreDocument);
documentsRouter.post("/retry-processing/:documentId", documentsController.retryProcessing);
documentsRouter.post(
  "/upload",
  validateSchema(documentsSchema.uploadDocumentSchema),
  documentsController.uploadDocument,
);
documentsRouter.get("/:documentId/storyboard.vtt", documentsController.getStoryboard);
documentsRouter.get("/:documentId/captions/:index.vtt", documentsController.getCaption);
documentsRouter.get("/:documentId/hls/:playlist", documentsController.getHlsPlaylistFile);
documentsRouter.get("/:documentId/stream", documentsController.streamMedia);
documentsRouter.get("/:documentId/download-source", documentsController.getMyDownloadSource);
documentsRouter.get("/:documentId/download", documentsController.downloadMyDocument);
documentsRouter.get(
  "{/:parentId}",
  validateSchema(documentsSchema.listDocumentsParamsSchema),
  documentsController.listMyDocuments,
);
