import React from 'react';
import { Mail, MessageSquare, ShieldCheck } from 'lucide-react/dist/lucide-react';

export default function Contact() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-20">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-[1000] uppercase tracking-tighter text-slate-900 mb-4 italic">
          Get in <span className="text-indigo-600 not-italic">Touch</span>
        </h1>
        <p className="text-slate-500 font-medium uppercase text-[10px] tracking-[0.3em]">
          We typically respond within 24 hours
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Support Information */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-indigo-50 w-12 h-12 rounded-2xl flex items-center justify-center text-indigo-600 mb-6">
              <Mail size={24} />
            </div>
            <h3 className="font-black uppercase text-xs tracking-widest text-slate-800 mb-2">Email Support</h3>
            <p className="text-sm text-slate-500 font-medium mb-4">For technical issues or business inquiries:</p>
            <a href="mailto:support@yourdomain.com" className="text-indigo-600 font-bold text-lg hover:underline">
              support@gofiletools.com
            </a>
          </div>

          <div className="bg-slate-900 p-8 rounded-3xl text-white">
            <h3 className="font-black uppercase text-xs tracking-widest text-indigo-400 mb-4">Our Commitment</h3>
            <ul className="space-y-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              <li className="flex items-center gap-3"><ShieldCheck size={16} className="text-indigo-400"/> 100% Data Privacy</li>
              <li className="flex items-center gap-3"><MessageSquare size={16} className="text-indigo-400"/> Direct Developer Access</li>
            </ul>
          </div>
        </div>

        {/* Simple Message Placeholder */}
        <div className="bg-indigo-600 rounded-3xl p-10 text-white flex flex-col justify-center">
          <h2 className="text-2xl font-black uppercase tracking-tighter italic mb-6">Suggestions?</h2>
          <p className="text-indigo-100 text-sm leading-relaxed font-medium mb-8">
            We are constantly improving our PDF tools. If you need a specific feature or found a bug, let us know via email.
          </p>
          <div className="p-4 bg-indigo-500/30 rounded-2xl border border-indigo-400/30 text-[10px] uppercase font-black tracking-widest">
            Average Response Time: 1 Business Day
          </div>
        </div>
      </div>
    </div>
  );
}