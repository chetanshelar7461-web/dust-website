'use client';
import { motion } from 'framer-motion';
import { Instagram, Heart, MessageCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const POSTS = [
  { img: 'https://images.pexels.com/photos/37816783/pexels-photo-37816783.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Alphonso season is here 🥭', likes: '4.2k' },
  { img: 'https://images.pexels.com/photos/31428126/pexels-photo-31428126.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Nagpur lemons at sunrise 🍋', likes: '3.1k' },
  { img: 'https://images.pexels.com/photos/2622185/pexels-photo-2622185.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Farm to sachet in 48hrs 🌿', likes: '2.9k' },
  { img: 'https://images.pexels.com/photos/12303101/pexels-photo-12303101.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Tropical drop coming soon', likes: '5.8k' },
  { img: 'https://images.pexels.com/photos/12738991/pexels-photo-12738991.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Add water. Sip magic.', likes: '6.4k' },
  { img: 'https://images.pexels.com/photos/34239783/pexels-photo-34239783.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Ritual mornings 🌅', likes: '3.7k' },
];

export function InstagramFeed() {
  return (
    <section className="py-24 bg-white dark:bg-emerald-950">
      <div className="container">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900 dark:text-emerald-200 dark:border-emerald-700">Instagram</Badge>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-emerald-950 dark:text-emerald-50">@dust.motherland</h2>
          <a href="https://www.instagram.com/dustofficial" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-300 hover:underline text-sm">
            <Instagram className="w-4 h-4"/> Follow for daily fruit stories
          </a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {POSTS.map((p, i) => (
            <motion.a key={i} href="https://www.instagram.com/dustofficial" target="_blank" rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-emerald-100">
              <div className="absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-500" style={{ backgroundImage: `url(${p.img})` }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition"/>
              <div className="absolute bottom-0 inset-x-0 p-3 text-white opacity-0 group-hover:opacity-100 transition">
                <div className="text-xs line-clamp-2">{p.caption}</div>
                <div className="flex items-center gap-3 mt-1 text-[10px]">
                  <span className="flex items-center gap-1"><Heart className="w-3 h-3"/> {p.likes}</span>
                  <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3"/></span>
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
