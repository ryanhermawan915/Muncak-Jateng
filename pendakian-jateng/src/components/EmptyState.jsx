import { Inbox } from 'lucide-react';

export default function EmptyState({ message = 'Tidak ada data', action }) {
  return (
    <div className="text-center py-16">
      <Inbox size={48} className="mx-auto text-gray-300" />
      <p className="mt-3 text-gray-500">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}