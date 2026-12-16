'use client';
import { useEffect, useState } from 'react';

export function BadPage() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    fetch('/api/items').then((r) => r.json()).then(setItems);
  }, []);
  return <div>{items.length}</div>;
}
