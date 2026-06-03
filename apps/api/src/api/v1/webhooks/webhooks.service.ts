import type { IncomingHttpHeaders } from "node:http";
import { AppError } from "../../../lib/app-error.js";
import { verifyWebhookToken } from "../../../lib/jwt.js";

// Sample notification request from Google Drive push channels:
// {
//   accept: '*/*',
//   host: 'localhost:4000',
//   'user-agent': 'APIs-Google; (+https://developers.google.com/webmasters/APIs-Google.html)',
//   'accept-encoding': 'gzip, deflate, br',
//   'x-request-id': '480c9b30a4217c3ace1f82325bfde8fc',
//   'x-real-ip': '66.249.83.4',
//   'x-forwarded-port': '443',
//   'x-forwarded-scheme': 'https',
//   'x-original-uri': '/api/v1/webhooks/google-drive/',
//   'x-scheme': 'https',
//   'x-goog-channel-id': 'drive-webhook-6a1c7e4e37be9f1ba29edac0-6b0e963f-dc2d-4840-984a-9dda54472650',
//   'x-goog-channel-expiration': 'Wed, 10 Jun 2026 11:22:32 GMT',
//   'x-goog-resource-state': 'sync',
//   'x-goog-message-number': '1',
//   'x-goog-resource-id': 'oM2bX3Nd2F4CXYmhcSJNXpzBfRE',
//   'x-goog-resource-uri': 'https://www.googleapis.com/drive/v3/changes?alt=json&pageToken=11233',
//   'x-forwarded-proto': 'https',
//   'x-forwarded-host': '71crn69p-4000.inc1.devtunnels.ms',
//   'x-forwarded-for': '66.249.83.4',
//   'proxy-connection': 'Keep-Alive',
//   'content-length': '0'
// }

// Watch channel registration response shape:
// {
//   kind: 'api#channel',
//   id: 'drive-webhook-f8793481-a847-4efd-9a06-9c73d8d4481e',
//   resourceId: 'oM2bX3Nd2F4CXYmhcSJNXpzBfRE',
//   resourceUri: 'https://www.googleapis.com/drive/v3/changes?alt=json&pageToken=11211',
//   expiration: '1781085218000'
// }

export const handleGoogleDriveWebhook = async (userId: string, headers: IncomingHttpHeaders) => {
  const channelToken = headers["x-goog-channel-token"] as string | undefined;
  const payload = verifyWebhookToken(channelToken);
  if (!payload || payload.userId !== userId) {
    throw AppError.unauthorized("Invalid webhook channel token");
  }

  console.log(userId);
  console.log(headers);
};
