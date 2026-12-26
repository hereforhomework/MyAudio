import { Alert } from '@heroui/react';

export default function StatusAlert({ tone, text }) {
  if (!text) return null;
  return (
    <Alert status={tone} className="status-alert" role="status">
      <Alert.Indicator />
      <Alert.Content><Alert.Description>{text}</Alert.Description></Alert.Content>
    </Alert>
  );
}
