import { Suspense } from 'react';
import SearchClient from './SearchClient';

export const metadata = { title: '搜尋' };

export default function SearchPage() {
  return (
    <div className="container section" style={{ maxWidth: 820 }}>
      <h1>搜尋</h1>
      <Suspense>
        <SearchClient />
      </Suspense>
    </div>
  );
}
