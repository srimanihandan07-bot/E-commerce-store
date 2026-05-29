import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 text-zinc-400 text-sm py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-lg font-extrabold tracking-tight text-transparent">
              SmartStore
            </span>
          </Link>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Experience the future of smart living. We offer high-quality, next-generation smart gadgets and home devices designed to make your life easier, more connected, and highly efficient.
          </p>
        </div>
        
        <div>
          <h4 className="text-zinc-200 font-semibold mb-4">Shop Categories</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/products?category=Wearables" className="hover:text-zinc-200 transition-colors">Wearables</Link></li>
            <li><Link to="/products?category=Smart%20Home" className="hover:text-zinc-200 transition-colors">Smart Home</Link></li>
            <li><Link to="/products?category=Audio" className="hover:text-zinc-200 transition-colors">Audio & Sound</Link></li>
            <li><Link to="/products?category=Entertainment" className="hover:text-zinc-200 transition-colors">Smart Entertainment</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-zinc-200 font-semibold mb-4">Customer Service</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/about" className="hover:text-zinc-200 transition-colors">About Us</Link></li>
            <li><Link to="/dashboard?tab=orders" className="hover:text-zinc-200 transition-colors">Track Your Order</Link></li>
            <li><a href="#" className="hover:text-zinc-200 transition-colors">Shipping & Returns</a></li>
            <li><a href="#" className="hover:text-zinc-200 transition-colors">Privacy Policy</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-zinc-200 font-semibold mb-4">Contact Info</h4>
          <ul className="space-y-2 text-xs text-zinc-500">
            <li>Email: support@smartstore.com</li>
            <li>Phone: +1 (555) 019-2834</li>
            <li>Address: 100 Innovation Way, Tech District, SF, CA</li>
          </ul>
        </div>
      </div>
      
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 border-t border-zinc-900 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-600">
        <p>© {new Date().getFullYear()} SmartStore Inc. All rights reserved.</p>
        <div className="flex gap-4">
          <a href="#" className="hover:text-zinc-400 transition-colors">Twitter</a>
          <a href="#" className="hover:text-zinc-400 transition-colors">GitHub</a>
          <a href="#" className="hover:text-zinc-400 transition-colors">LinkedIn</a>
        </div>
      </div>
    </footer>
  );
};
