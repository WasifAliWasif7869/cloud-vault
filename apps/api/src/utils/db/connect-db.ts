import mongoose from "mongoose"

const MONGODB_URI = process.env.MONGODB_URI || ""

const connectToDB = async () => {
  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
    return
  }
  try {
    await mongoose.connect(MONGODB_URI)
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
}

export default connectToDB
