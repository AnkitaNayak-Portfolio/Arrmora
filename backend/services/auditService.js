import AuditLog from '../models/AuditLog.js';

export const logAdminAction = async ({
  req,
  admin,
  action,
  resource,
  resourceId = '',
  details = '',
}) => {
  try {
    await AuditLog.create({
      admin: admin?._id || req?.admin?._id || null,
      adminEmail: admin?.email || req?.admin?.email || 'unknown',
      action,
      resource,
      resourceId: String(resourceId || ''),
      details,
      ip: req?.ip || '',
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
};
