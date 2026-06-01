import type { Request, Response } from "express"
import {
  getAllIntegrationsList,
  getAuthIntegrationIds
} from "../../../config/integrations.js"
import IntegrationModel from "../../../db/models/integrations.model.js"
import {
  getGoogleDriveAuthUrl,
  getGoogleDriveTokens
} from "../../../lib/google-auth.js"

export const listUserIntegrations = async (req: Request, res: Response) => {
  const userId = req.user._id.toString()
  const currentlyActiveIntegrations = await IntegrationModel.find({
    userId: userId
  })
  const allIntegrations = getAllIntegrationsList()
  if (!currentlyActiveIntegrations.length) {
    return res.ok({
      message: "Integrations list fetched successfully",
      result: allIntegrations
    })
  }

  const currentUserStatuses = allIntegrations.map((i) => ({
    ...i,
    status: currentlyActiveIntegrations.some(
      (activeIntegration) => activeIntegration.integrationId === i.integrationId
    )
  }))
  return res.ok({
    message: "Integrations list fetched successfully",
    result: currentUserStatuses
  })
}

export const deleteIntegration = async (req: Request, res: Response) => {
  return res.ok({ message: "Integration deleted successfully" })
}

export const generateAuthUrl = async (req: Request, res: Response) => {
  const integrationId = req.body.integrationId as ReturnType<
    typeof getAuthIntegrationIds
  >[number]

  if (integrationId === "GoogleDrive") {
    return res.ok({
      message: "Url generated successfully",
      url: getGoogleDriveAuthUrl()
    })
  }

  return res.internalServerError()
}

export const googleDriveCallback = async (req: Request, res: Response) => {
  const { code } = req.query as { code: string }
  if (!code) {
    res.badRequest("Invalid Code")
  }
  const tokens = await getGoogleDriveTokens(code)
  console.log(tokens)
  return res.ok({ message: "Integration Added Successfully" })
}
