import React from 'react';

export default function Privacy() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-20 text-slate-700 leading-relaxed">
      <h1 className="text-4xl font-black mb-8">Privacy Policy</h1>
      <p className="mb-4 font-bold">Last Updated: December 2025</p>
      <section className="space-y-6 text-sm">
        <p>At GoFileTools, we take your privacy seriously. This policy outlines how we handle your data.</p>
        <h2 className="text-xl font-bold text-slate-900">1. File Privacy</h2>
        <p>We do not store your files permanently. All files uploaded are processed in-memory or in temporary storage and are deleted automatically within 60 minutes.</p>
        <h2 className="text-xl font-bold text-slate-900">2. Cookies and Ads</h2>
        <p>We use Google AdSense to serve ads. Google may use cookies (DART cookies) to serve ads based on your visit to this and other sites.</p>
        <h2 className="text-xl font-bold text-slate-900">3. Data Collection</h2>
        <p>We collect standard log files (IP addresses, browser type) for security and analytical purposes only.</p>
      </section>
    </div>
  );
}