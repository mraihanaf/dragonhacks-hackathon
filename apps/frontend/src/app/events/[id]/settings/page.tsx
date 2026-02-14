import { EventSettingsForm } from "./event-settings-form";

export default async function EventSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EventSettingsForm eventId={id} />;
}
