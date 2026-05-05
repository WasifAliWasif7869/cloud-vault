import mongoose from "mongoose"

const MONGODB_URI = process.env.MONGODB_URI || ""

const connectToDB = async () => {
  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
    console.log("Already connected to DB")
    return
  }
  try {
    await mongoose.connect(MONGODB_URI)
    console.log("Successfully connected to DB")
  } catch (err) {
    console.error("Failed to connect to DB", err)
    process.exit(1)
  }
}

mongoose.connection.on("open", () => {
  // TODO: Add validation to DB
})
export default connectToDB
