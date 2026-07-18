'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';

export function WhatsAppFab() {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShow(true), 1500); return () => clearTimeout(t); }, []);
  const number = '919999999999'; // Placeholder
  const message = encodeURIComponent('Hi DUST™ team! I’d like to learn more.');
  const link = `https://wa.me/${number}?text=${message}`;
  return (
    <div className="fixed bottom-6 right-6 z-[60]">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.9 }} className="mb-3 w-72 rounded-2xl bg-white dark:bg-emerald-950 shadow-2xl border border-emerald-100 dark:border-emerald-800 overflow-hidden">
            <div className="bg-emerald-600 text-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">DUST™ Support</div>
                  <div className="text-xs opacity-80">Typically replies in minutes</div>
                </div>
                <button onClick={() => setOpen(false)}><X className="w-4 h-4"/></button>
              </div>
            </div>
            <div className="p-4 text-sm text-emerald-950 dark:text-emerald-100">
              👋 Hi! Have a question about products, bulk orders, or distribution?
              <a href={link} target="_blank" rel="noopener noreferrer" className="mt-4 block text-center py-2.5 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700">Chat on WhatsApp</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {show && (
        <motion.button
          initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200 }}
          onClick={() => setOpen(!open)}
          className="w-14 h-14 rounded-full bg-emerald-600 text-white grid place-items-center shadow-2xl shadow-emerald-500/40 hover:scale-110 transition"
          aria-label="WhatsApp chat"
        >
          <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-30"/>
          <MessageCircle className="w-6 h-6 relative"/>
        </motion.button>
      )}
    </div>
  );
}
