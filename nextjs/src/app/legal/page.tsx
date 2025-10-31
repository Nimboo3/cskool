
'use client';

import React from 'react';


export default function LegalPage() {


    return (
        <div className="w-full flex items-center justify-center min-h-[400px]">
            <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                    <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <p className="text-lg text-secondary-700 font-medium">Select a document from the left to view its contents</p>
                <p className="text-sm text-secondary-600 mt-2">Choose from Privacy Policy, Terms of Service, or Refund Policy</p>
            </div>
        </div>
    );
}