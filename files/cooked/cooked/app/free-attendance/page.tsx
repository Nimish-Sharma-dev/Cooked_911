'use client';

import Navbar from '@/components/Navbar';
import { CalendarCheck } from 'lucide-react';

export default function FreeAttendancePage() {
  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 pt-24 pb-12 flex flex-col items-center justify-center min-h-[80vh]">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-2">
            <CalendarCheck className="w-5 h-5 text-red" />
            <span className="font-mono text-xs text-text-muted tracking-widest">OFFICIAL NOTICE</span>
          </div>
          <h1 className="font-display text-6xl sm:text-8xl tracking-wider leading-none text-flicker mb-4">
            FREE
            <br />
            <span className="text-gradient-red">ATTENDANCE</span>
          </h1>
          <p className="text-text-muted text-sm font-mono tracking-widest">
            TODAY ONLY · ALL STUDENTS · NO QUESTIONS ASKED
          </p>
        </div>

        {/*
          ══════════════════════════════════════════════════════════
          FREE ATTENDANCE IMAGE SLOT
          
          To add your image:
          1. Drop your image file in /public/ folder
             e.g. /public/free-attendance.jpg
          
          2. Replace the placeholder div below with:
          
          <div className="relative w-full max-w-2xl rounded-2xl overflow-hidden border-2 border-red/30 glow-red">
            <Image
              src="/free-attendance.jpg"
              alt="Free Attendance"
              width={800}
              height={600}
              className="w-full object-cover"
            />
          </div>
          
          Don't forget to import Image from 'next/image' at the top!
          ══════════════════════════════════════════════════════════
        */}

        {/* Placeholder — replace with your image */}
        <div className="w-full max-w-2xl aspect-video rounded-2xl border-2 border-dashed border-red/30 bg-surface flex flex-col items-center justify-center gap-4 glow-red">
          <CalendarCheck className="w-16 h-16 text-red opacity-50" />
          <div className="text-center">
            <p className="font-display text-2xl tracking-widest text-text-muted">YOUR IMAGE HERE</p>
            <p className="font-mono text-xs text-text-muted mt-1 opacity-60">
              see comments in /app/free-attendance/page.tsx to add your image
            </p>
          </div>
        </div>

        {/* Footer flavour text */}
        <div className="mt-10 text-center space-y-2">
          <p className="font-mono text-xs text-text-muted tracking-widest">
            * attendance not actually free. this is a joke. please attend class.
          </p>
          <p className="font-mono text-xs text-red/50 tracking-widest">
            (or don't. we're not your parents.)
          </p>
        </div>
      </main>
    </div>
  );
}
