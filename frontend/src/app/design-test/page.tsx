import React from 'react';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Heading } from '@/components/ui/Heading';
import { useAuth } from '@/context/AuthContext';

// Prevent access in production builds
if (process.env.NODE_ENV === 'production') {
  notFound();
}

export default function DesignTestPage() {
  const { toggleTheme, theme } = useAuth();

  return (
    <div className="p-8 space-y-8">
      <Button onClick={() => alert('Button click works')}>Primary Button</Button>
      <Button variant="secondary" onClick={() => alert('Secondary click')}>Secondary Button</Button>
      <Button href="/" variant="primary">Link Button (to home)</Button>

      <div className="flex gap-2">
        <Badge status="passed" />
        <Badge status="pending" />
        <Badge status="flagged" />
        <Badge status="rejected" />
        <Badge status="expired" />
        <Badge status="unknown">?</Badge>
      </div>

      <div className="space-y-2">
        <Heading level={1}>Heading 1 – display font</Heading>
        <Heading level={2}>Heading 2 – display font</Heading>
        <Heading level={3}>Heading 3 – display font</Heading>
        <Heading level={4}>Heading 4 – UI font</Heading>
      </div>

      <button
        onClick={toggleTheme}
        className="mt-4 px-4 py-2 rounded-btn bg-espresso text-warmLinen"
      >
        Toggle Theme (currently {theme})
      </button>
    </div>
  );
}
