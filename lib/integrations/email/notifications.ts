/**
 * Notification layer: admin + client notifications.
 * Stub implementation; plug in Resend or another provider.
 */

export async function notifyNewRequest(
  _requestId: string,
  _title: string,
  _clientId: string
): Promise<void> {
  // TODO: send email to admin (e.g. Resend)
  // const adminEmails = process.env.ADMIN_NOTIFICATION_EMAIL?.split(",") ?? [];
  // await resend.emails.send({ to: adminEmails, subject: `New request: ${title}`, ... });
}

export async function notifyStatusChange(
  _requestId: string,
  _clientId: string,
  _newStatus: string
): Promise<void> {
  // TODO: notify client when status changes (e.g. to Delivered, Waiting on Client)
}

export async function notifyNewComment(
  _requestId: string,
  _clientId: string,
  _isInternal: boolean
): Promise<void> {
  // Only notify client when a non-internal comment is added
  // if (isInternal) return;
  // TODO: send email to client users
}
