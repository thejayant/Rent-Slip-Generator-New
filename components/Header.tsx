
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-brand-primary shadow-md print:hidden">
      <div className="container mx-auto px-4 py-4 md:px-6">
        <div className="flex items-center space-x-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h1 className="text-2xl font-bold text-white tracking-wide">
            Rent Slip Generator
          </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;
