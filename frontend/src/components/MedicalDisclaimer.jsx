import React from 'react';
import { ShieldAlert } from 'lucide-react';

export default function MedicalDisclaimer() {
  return (
    <div className="bg-yellow-50 dark:bg-yellow-900/30 border-l-4 border-yellow-400 p-4 rounded-r-md mt-6 animate-in fade-in">
      <div className="flex">
        <div className="flex-shrink-0">
          <ShieldAlert className="h-5 w-5 text-yellow-400" aria-hidden="true" />
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
            Important Medical Disclaimer
          </h3>
          <div className="mt-2 text-sm text-yellow-700 dark:text-yellow-300">
            <p>
              AI-generated health information is for educational purposes only and is not a medical diagnosis. 
              The medications listed are generic suggestions and should not be taken without consulting a qualified healthcare professional.
              If this is a medical emergency, please call your local emergency services immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
