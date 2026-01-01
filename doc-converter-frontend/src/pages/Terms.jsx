import React from 'react';

export default function Terms() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-20 text-slate-700 leading-relaxed">
      <h1 className="text-4xl font-black mb-8">Terms of Service</h1>
      <p className="mb-4 font-bold">Last Updated: December 2025</p>
      <section className="space-y-6 text-sm">
        <h2 className="text-xl font-bold text-slate-900">1. Acceptance of Terms</h2>
        <p>By using GoFileTools, you agree to be bound by these terms. If you do not agree, please cease use of the tool immediately.</p>
        <h2 className="text-xl font-bold text-slate-900">2. Usage Limits</h2>
        <p>Users are prohibited from using this service for any illegal activities or to process copyrighted material they do not own.</p>
        <h2 className="text-xl font-bold text-slate-900">3. Disclaimer</h2>
        <p>The service is provided "as is". We are not responsible for any data loss or errors in file conversion.</p>
      </section>
    </div>
  );
}