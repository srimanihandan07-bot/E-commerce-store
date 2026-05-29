import React from 'react';
import { Cpu, ShieldCheck, Award, Heart, HelpCircle, Mail } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Title */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-100">About SmartStore</h1>
        <p className="text-zinc-400 max-w-xl mx-auto">
          We are on a mission to bring future-ready smart technology and automation into every home, making life more connected and highly efficient.
        </p>
      </div>

      {/* Grid Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 rounded-2xl border border-zinc-900 bg-zinc-950/40 space-y-4">
          <div className="p-3 bg-violet-500/10 rounded-xl text-violet-400 w-fit">
            <Cpu className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-zinc-200">Our Vision</h3>
          <p className="text-zinc-500 text-sm leading-relaxed">
            Technology should serve to simplify your lifestyle. We carefully select next-generation smart gadgets that integrate seamlessly into your daily routine, optimizing comfort and saving energy.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-zinc-900 bg-zinc-950/40 space-y-4">
          <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400 w-fit">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-zinc-200">Quality Guarantee</h3>
          <p className="text-zinc-500 text-sm leading-relaxed">
            Every product in our smart catalog undergoes rigorous testing for hardware durability, companion app connectivity, and software compatibility to ensure a premium user experience.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-zinc-900 bg-zinc-950/40 space-y-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 w-fit">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-zinc-200">Award-Winning Design</h3>
          <p className="text-zinc-500 text-sm leading-relaxed">
            We prioritize minimalist, premium aesthetics. Our collection features devices that look stunning on your wrist, on your desk, or mounted on your living room walls.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-zinc-900 bg-zinc-950/40 space-y-4">
          <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400 w-fit">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-zinc-200">Customer Centric</h3>
          <p className="text-zinc-500 text-sm leading-relaxed">
            Our support engineers are available 24/7 to assist with smart home configurations, device pairing, or any general e-commerce questions you may have along the way.
          </p>
        </div>
      </div>

      {/* Support FAQ */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-zinc-100 text-center">Frequently Asked Questions</h2>
        <div className="space-y-4">
          <div className="p-5 rounded-xl border border-zinc-900 bg-zinc-950/20 space-y-2">
            <h4 className="font-semibold text-zinc-300 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              Do these products work with Alexa and Google Assistant?
            </h4>
            <p className="text-zinc-500 text-sm leading-relaxed pl-6">
              Yes, almost all our smart home devices support voice control integration with Google Home, Amazon Alexa, and Apple HomeKit. Compatibility details are listed on individual product pages.
            </p>
          </div>
          <div className="p-5 rounded-xl border border-zinc-900 bg-zinc-950/20 space-y-2">
            <h4 className="font-semibold text-zinc-300 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              What is your warranty policy?
            </h4>
            <p className="text-zinc-500 text-sm leading-relaxed pl-6">
              We provide a comprehensive 1-year replacement warranty on all electronic smart hardware. If a device has manufacturing defects, we will replace it free of charge.
            </p>
          </div>
        </div>
      </div>

      {/* Contact Form */}
      <div className="border border-zinc-900 bg-zinc-950/30 rounded-2xl p-8 space-y-6">
        <h2 className="text-2xl font-bold text-zinc-100 text-center flex items-center justify-center gap-2">
          <Mail className="w-5 h-5 text-indigo-400" />
          Get In Touch
        </h2>
        <form onSubmit={(e) => { e.preventDefault(); alert('Message sent successfully!'); }} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                className="w-full h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                className="w-full h-11 px-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Message</label>
            <textarea
              required
              rows={4}
              className="w-full p-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-indigo-600 font-semibold text-zinc-100 hover:bg-indigo-500 transition-colors"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
};
