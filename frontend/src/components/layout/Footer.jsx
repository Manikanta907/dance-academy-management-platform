import React from 'react';
import { MapPin, Phone, Mail, Instagram, Youtube, Facebook } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CadenceLogo } from '../common/CadenceLogo.jsx';

export function Footer() {
  return (
    <footer className="bg-[#090506]/95 backdrop-blur-xl text-slate-400 border-t border-[#C84B5C]/20 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <CadenceLogo lightText={true} />
            <p className="text-xs sm:text-sm text-slate-400 max-w-sm leading-relaxed">
              Learn • Practice • Perform • Grow. Empowering dancers of all skill levels through world-class pathway training, real-time studio attendance, and performance analytics.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="p-2 rounded-full bg-[#180D11] border border-[#C84B5C]/20 text-slate-400 hover:text-white hover:border-[#C84B5C] transition">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-full bg-[#180D11] border border-[#C84B5C]/20 text-slate-400 hover:text-white hover:border-[#C84B5C] transition">
                <Youtube className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-full bg-[#180D11] border border-[#C84B5C]/20 text-slate-400 hover:text-white hover:border-[#C84B5C] transition">
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Academy</h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li><Link to="/about" className="hover:text-[#E68A97] transition">About Us</Link></li>
              <li><Link to="/courses" className="hover:text-[#E68A97] transition">Dance Classes</Link></li>
              <li><Link to="/instructors" className="hover:text-[#E68A97] transition">Master Faculty</Link></li>
              <li><Link to="/schedule" className="hover:text-[#E68A97] transition">Class Timetable</Link></li>
              <li><Link to="/events" className="hover:text-[#E68A97] transition">Competitions & Events</Link></li>
            </ul>
          </div>

          {/* Dance Styles */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Pathways</h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li><span className="hover:text-[#E68A97] cursor-pointer transition">Classical Ballet</span></li>
              <li><span className="hover:text-[#E68A97] cursor-pointer transition">Lyrical Contemporary</span></li>
              <li><span className="hover:text-[#E68A97] cursor-pointer transition">Urban Hip-Hop</span></li>
              <li><span className="hover:text-[#E68A97] cursor-pointer transition">Salsa & Bachata</span></li>
              <li><span className="hover:text-[#E68A97] cursor-pointer transition">Bollywood Cinematic</span></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Contact</h4>
            <ul className="space-y-3 text-xs sm:text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C84B5C] flex-shrink-0 mt-0.5" />
                <span>450 Grand Avenue, Arts District, San Francisco, CA</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C84B5C] flex-shrink-0" />
                <span>+1 (555) 234-5678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C84B5C] flex-shrink-0" />
                <span>neela@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Cadence Dance Academy. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-rose-300 transition">Privacy Policy</a>
            <a href="#" className="hover:text-rose-300 transition">Terms of Service</a>
            <a href="#" className="hover:text-rose-300 transition">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
