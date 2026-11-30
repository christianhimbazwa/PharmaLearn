import React from 'react';
import { Link } from 'react-router-dom';
import { Pill, Github, Twitter, Linkedin, Mail, MessageCircle, Facebook } from 'lucide-react';
import { SOCIAL_LINKS, WHATSAPP_NUMBER_DISPLAY, WHATSAPP_NUMBER_RAW } from '../constants/plans';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                <Pill className="text-white w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-gray-900 tracking-tight">PharmaLearn<span className="text-emerald-600">Pro</span></span>
            </Link>
            <p className="text-gray-500 text-sm max-w-xs">
              La plateforme de référence pour l'éducation pharmaceutique. Conçue par Christian Himbazwa pour l'excellence en officine.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Ressources</h3>
            <ul className="space-y-2">
              <li><Link to="/cours" className="text-gray-500 hover:text-emerald-600 text-sm">Tous les cours</Link></li>
              <li><Link to="/medicaments" className="text-gray-500 hover:text-emerald-600 text-sm">Base médicaments</Link></li>
              <li><Link to="/quiz" className="text-gray-500 hover:text-emerald-600 text-sm">Quiz interactifs</Link></li>
              <li><Link to="/abonnements" className="text-emerald-700 hover:text-emerald-800 text-sm font-semibold">Versions payantes & Tarifs</Link></li>
              <li><Link to="/feedback" className="text-gray-500 hover:text-emerald-600 text-sm font-semibold">Laisser un avis (Feedback)</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Contact & Support</h3>
            <ul className="space-y-2">
              <li>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER_RAW}?text=${encodeURIComponent("Bonjour, je souhaite obtenir des informations sur les versions payantes de PharmaLearn.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 hover:text-emerald-800 text-sm font-semibold flex items-center"
                >
                  <MessageCircle className="w-4 h-4 mr-2 shrink-0" />
                  WhatsApp : {WHATSAPP_NUMBER_DISPLAY}
                </a>
              </li>
              <li>
                <a href="mailto:christianhimbazwa@gmail.com" className="text-gray-500 hover:text-emerald-600 text-sm flex items-center">
                  <Mail className="w-4 h-4 mr-2" />
                  Email professionnel
                </a>
              </li>
              <li>
                <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-emerald-600 text-sm flex items-center">
                  <Facebook className="w-4 h-4 mr-2" />
                  Facebook
                </a>
              </li>
              <li>
                <a href={SOCIAL_LINKS.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-emerald-600 text-sm flex items-center">
                  <Twitter className="w-4 h-4 mr-2" />
                  Twitter
                </a>
              </li>
              <li>
                <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-emerald-600 text-sm flex items-center">
                  <Linkedin className="w-4 h-4 mr-2" />
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-4 md:mb-0">
            © {new Date().getFullYear()} PharmaLearn Pro. Développé par Christian Himbazwa.
          </p>
          <div className="flex space-x-6">
            <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-gray-400 hover:text-emerald-600">
              <Facebook className="w-5 h-5" />
            </a>
            <a href={SOCIAL_LINKS.twitter} target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="text-gray-400 hover:text-emerald-600">
              <Twitter className="w-5 h-5" />
            </a>
            <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-gray-400 hover:text-emerald-600">
              <Linkedin className="w-5 h-5" />
            </a>
            <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="text-gray-400 hover:text-emerald-600">
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
