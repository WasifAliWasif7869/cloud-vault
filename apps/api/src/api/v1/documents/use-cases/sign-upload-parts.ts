import UploadingDocuments from "../../../../db/models/uploading-documents.js";
import { AppError } from "../../../../lib/app-error.js";
import * as storage from "../../../../lib/storage.js";
import type { SignUploadPartsPayload } from "../documents.schema.js";
import { UNVERIFIABLE_UPLOAD_MESSAGE } from "../files.shared.js";

export const signFileUploadParts = async ({
  id,
  userId,
  partNumbers,
}: SignUploadPartsPayload & { id: string; userId: string }) => {
  const upload = await UploadingDocuments.findOne({ _id: id, userId, source: "uploaded" }).select("+partHashes").lean();
  if (!upload?.bucketKey || !upload.uploadId) throw AppError.notFound("Upload not found");
  const { bucketKey, uploadId, partHashes } = upload;
  if (!partHashes?.length) throw AppError.badRequest(UNVERIFIABLE_UPLOAD_MESSAGE);

  return await Promise.all(
    [...new Set(partNumbers)].map((partNumber) => {
      const sha256 = partHashes[partNumber - 1];
      if (!sha256) throw AppError.badRequest(`Part ${partNumber} is not part of this upload`);
      return storage.signUploadPart({ bucketKey, uploadId, partNumber, sha256 });
    }),
  );
};
