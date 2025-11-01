
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-100 border-t border-slate-200 py-4 mt-12 print:hidden">
      <div className="container mx-auto px-4 md:px-6 text-center">
        <p className="text-sm text-slate-600">
          Built with React & Tailwind CSS. &copy; {new Date().getFullYear()} Rent Slip Generator.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
