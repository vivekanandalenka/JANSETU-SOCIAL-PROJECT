import Notification from "../models/Notification.js";

const createNotification = async ({
  recipient,
  complaint = null,
  title,
  message,
  type = "info",
}) => {
  if (!recipient || !title || !message) return null;

  try {
    return await Notification.create({
      recipient,
      complaint,
      title,
      message,
      type,
    });
  } catch (error) {
    // Notifications are helpful side effects and must not block core workflow.
    console.error("Create notification error:", error.message);
    return null;
  }
};

export default createNotification;
