import Notification from '../models/Notification.js';

export const createNotification = async ({
  recipientType,
  user = null,
  title,
  message,
  type = 'system',
  link = '',
}) => {
  try {
    return await Notification.create({
      recipientType,
      user,
      title,
      message,
      type,
      link,
    });
  } catch (err) {
    console.error('Notification error:', err.message);
    return null;
  }
};
