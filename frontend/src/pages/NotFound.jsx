import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-charcoal flex items-center justify-center text-center px-6">
      <div>
        <p className="font-serif text-9xl font-light text-gold/10 mb-2">404</p>
        <div className="text-gold text-2xl mb-4">✦</div>
        <h1 className="font-serif text-3xl text-ivory font-light mb-3">Page Not Found</h1>
        <p className="text-ivory/25 text-sm mb-10 font-light">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="btn-primary inline-flex">Return Home</Link>
      </div>
    </div>
  );
}
