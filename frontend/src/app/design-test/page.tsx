import { notFound } from 'next/navigation';
import DesignTestPreview from './DesignTestPreview';

export const dynamic = 'force-dynamic';

export default function DesignTestPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return <DesignTestPreview />;
}
