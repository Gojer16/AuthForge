'use client';

import { Layout } from '../components/Layout';
import { useState } from 'react';

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const steps = [
    {
      id: 1,
      title: 'Secret Key Generation',
      description: 'When you set up 2FA, the service generates a unique secret key and shares it with your authenticator app.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
      ),
      color: 'blue',
    },
    {
      id: 2,
      title: 'Time-Based Calculation',
      description: 'The app uses the current time (divided into 30-second windows) and your secret key to generate codes.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'green',
    },
    {
      id: 3,
      title: 'HMAC Algorithm',
      description: 'The app runs the secret key and timestamp through the HMAC-SHA1 algorithm to create a unique hash.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
        </svg>
      ),
      color: 'purple',
    },
    {
      id: 4,
      title: '6-Digit Code Extraction',
      description: 'The app extracts 6 digits from the hash and displays them. This code is valid for 30 seconds.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
        </svg>
      ),
      color: 'orange',
    },
    {
      id: 5,
      title: 'Verification',
      description: 'When you enter the code, the server calculates what the code should be and compares it to your input.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'red',
    },
  ];

  const features = [
    {
      title: 'No Internet Required',
      description: 'Your authenticator app works offline. The codes are generated locally using math and time.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
        </svg>
      ),
    },
    {
      title: 'Time Synchronization',
      description: 'Both your device and the server must have accurate time. We check for time drift with the Clock Sync tool.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: 'QR Code Transfer',
      description: 'Secrets are shared via QR codes. Our QR Scanner lets you decode and understand these codes.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4h2v-4zM6 20h2v-4H6v4zm6-6h2v-4h-2v4zm-6 0h2v-4H6v4zm12-6h2V4h-2v4zM6 10h2V4H6v6zm6-6h2V4h-2v4z" />
        </svg>
      ),
    },
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; border: string; text: string; hover: string }> = {
      blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', hover: 'hover:bg-blue-100' },
      green: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-600', hover: 'hover:bg-green-100' },
      purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-600', hover: 'hover:bg-purple-100' },
      orange: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-600', hover: 'hover:bg-orange-100' },
      red: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-600', hover: 'hover:bg-red-100' },
    };
    return colors[color] || colors.blue;
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            How TOTP Authentication Works
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            TOTP (Time-based One-Time Password) is the technology behind Google Authenticator. 
            Here's the step-by-step process of how those 6-digit codes are generated.
          </p>
        </div>

        {/* Process Steps */}
        <div className="space-y-6 mb-16">
          {steps.map((step, index) => {
            const colors = getColorClasses(step.color);
            return (
              <div key={step.id} className="relative">
                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="absolute left-8 top-16 w-0.5 h-8 bg-slate-300" />
                )}
                
                <div
                  className={`bg-white rounded-xl border-2 p-6 cursor-pointer transition-all duration-300 ${
                    activeStep === step.id ? colors.border : 'border-slate-200'
                  } hover:shadow-lg`}
                  onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}
                >
                  <div className="flex items-start gap-4">
                    {/* Step Number & Icon */}
                    <div className={`flex-shrink-0 w-16 h-16 rounded-xl ${colors.bg} ${colors.text} flex items-center justify-center`}>
                      {step.icon}
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`text-sm font-bold px-2 py-1 rounded ${colors.bg} ${colors.text}`}>
                          Step {step.id}
                        </span>
                        <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
                      </div>
                      <p className="text-slate-600">{step.description}</p>
                    </div>
                    
                    {/* Expand Indicator */}
                    <div className={`text-slate-400 transition-transform ${activeStep === step.id ? 'rotate-180' : ''}`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                  
                  {/* Expanded Content */}
                  {activeStep === step.id && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <div className={`${colors.bg} rounded-lg p-4`}>
                        <h4 className={`font-semibold ${colors.text} mb-2`}>Technical Details</h4>
                        {step.id === 1 && (
                          <p className="text-sm text-slate-700">
                            The secret is a Base32-encoded string (like &quot;JBSWY3DPEHPK3PXP&quot;). 
                            It&apos;s typically displayed as a QR code for easy scanning.
                          </p>
                        )}
                        {step.id === 2 && (
                          <p className="text-sm text-slate-700">
                            Current Unix timestamp ÷ 30 seconds = Time Counter. Both your device 
                            and server calculate using the same time window.
                          </p>
                        )}
                        {step.id === 3 && (
                          <p className="text-sm text-slate-700">
                            HMAC-SHA1(secret, time_counter) produces a 20-byte hash. 
                            This is the same algorithm used in many security systems.
                          </p>
                        )}
                        {step.id === 4 && (
                          <p className="text-sm text-slate-700">
                            The last 4 bits of the hash determine which 4 bytes to use. 
                            These bytes are converted to a 6-digit number using modulo.
                          </p>
                        )}
                        {step.id === 5 && (
                          <p className="text-sm text-slate-700">
                            The server accepts codes from the current, previous, and next 
                            time window (90 seconds total) to account for clock drift.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Key Features */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-6 text-center">Why TOTP is Secure</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <div className="text-blue-400">{feature.icon}</div>
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Try It Yourself */}
        <div className="mt-12 text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Ready to Try It?</h2>
          <p className="text-slate-600 mb-6">
            Explore the tools to see TOTP in action
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="/verify"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Verify a Code
            </a>
            <a
              href="/qr-scanner"
              className="px-6 py-3 bg-white text-slate-700 border border-slate-300 rounded-lg font-medium hover:bg-slate-50 transition-colors"
            >
              Scan a QR Code
            </a>
            <a
              href="/clock-sync"
              className="px-6 py-3 bg-white text-slate-700 border border-slate-300 rounded-lg font-medium hover:bg-slate-50 transition-colors"
            >
              Check Clock Sync
            </a>
          </div>
        </div>
      </div>
    </Layout>
  );
}
