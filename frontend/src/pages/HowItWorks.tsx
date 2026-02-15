import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Key, Clock, Cpu, Hash, CheckCircle, WifiOff, Scan, Timer, ArrowRight } from 'lucide-react';

export const HowItWorks = () => {
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const steps = [
    {
      id: 1,
      title: 'Secret Key Generation',
      description: 'When you set up 2FA, the service generates a unique secret key and shares it with your authenticator app.',
      icon: Key,
      color: 'blue',
      details: 'The secret is a Base32-encoded string (like "JBSWY3DPEHPK3PXP"). It\'s typically displayed as a QR code for easy scanning.',
      link: { path: '/qr-scanner', label: 'Try QR Scanner', description: 'Decode and understand QR codes' },
    },
    {
      id: 2,
      title: 'Time-Based Calculation',
      description: 'The app uses the current time (divided into 30-second windows) and your secret key to generate codes.',
      icon: Clock,
      color: 'green',
      details: 'Current Unix timestamp ÷ 30 seconds = Time Counter. Both your device and server calculate using the same time window.',
      link: { path: '/clock-sync', label: 'Check Clock Sync', description: 'Verify your device time is accurate' },
    },
    {
      id: 3,
      title: 'HMAC Algorithm',
      description: 'The app runs the secret key and timestamp through the HMAC-SHA1 algorithm to create a unique hash.',
      icon: Cpu,
      color: 'purple',
      details: 'HMAC-SHA1(secret, time_counter) produces a 20-byte hash. This is the same algorithm used in many security systems.',
      link: { path: '/verify', label: 'Verify a Code', description: 'See how codes are validated' },
    },
    {
      id: 4,
      title: '6-Digit Code Extraction',
      description: 'The app extracts 6 digits from the hash and displays them. This code is valid for 30 seconds.',
      icon: Hash,
      color: 'orange',
      details: 'The last 4 bits of the hash determine which 4 bytes to use. These bytes are converted to a 6-digit number using modulo.',
      link: { path: '/', label: 'Generate Codes', description: 'See live TOTP codes in action' },
    },
    {
      id: 5,
      title: 'Verification',
      description: 'When you enter the code, the server calculates what the code should be and compares it to your input.',
      icon: CheckCircle,
      color: 'red',
      details: 'The server accepts codes from the current, previous, and next time window (90 seconds total) to account for clock drift.',
      link: { path: '/verify', label: 'Test Verification', description: 'Try entering and validating codes' },
    },
  ];

  const features = [
    {
      title: 'No Internet Required',
      description: 'Your authenticator app works offline. The codes are generated locally using math and time.',
      icon: WifiOff,
    },
    {
      title: 'Time Synchronization',
      description: 'Both your device and the server must have accurate time. We check for time drift with the Clock Sync tool.',
      icon: Timer,
    },
    {
      title: 'QR Code Transfer',
      description: 'Secrets are shared via QR codes. Our QR Scanner lets you decode and understand these codes.',
      icon: Scan,
    },
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; border: string; text: string; iconBg: string }> = {
      blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', iconBg: 'bg-blue-100' },
      green: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-600', iconBg: 'bg-green-100' },
      purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-600', iconBg: 'bg-purple-100' },
      orange: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-600', iconBg: 'bg-orange-100' },
      red: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-600', iconBg: 'bg-red-100' },
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          How TOTP Authentication Works
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          TOTP (Time-based One-Time Password) is the technology behind Google Authenticator. 
          Here's the step-by-step process of how those 6-digit codes are generated.
        </p>
      </div>

      {/* Process Steps */}
      <div className="space-y-6 mb-16">
        {steps.map((step, index) => {
          const colors = getColorClasses(step.color);
          const Icon = step.icon;
          return (
            <div key={step.id} className="relative">
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="absolute left-8 top-16 w-0.5 h-8 bg-gray-300" />
              )}
              
              <div
                className={`bg-white rounded-xl border-2 p-6 cursor-pointer transition-all duration-300 ${
                  activeStep === step.id ? colors.border : 'border-gray-200'
                } hover:shadow-lg`}
                onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}
              >
                <div className="flex items-start gap-4">
                  {/* Step Number & Icon */}
                  <div className={`flex-shrink-0 w-16 h-16 rounded-xl ${colors.iconBg} ${colors.text} flex items-center justify-center`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`text-sm font-bold px-2 py-1 rounded ${colors.bg} ${colors.text}`}>
                        Step {step.id}
                      </span>
                      <h3 className="text-xl font-bold text-gray-900">{step.title}</h3>
                    </div>
                    <p className="text-gray-600">{step.description}</p>
                  </div>
                  
                  {/* Expand Indicator */}
                  <div className={`text-gray-400 transition-transform ${activeStep === step.id ? 'rotate-180' : ''}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                
                {/* Expanded Content */}
                {activeStep === step.id && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className={`${colors.bg} rounded-lg p-4`}>
                      <h4 className={`font-semibold ${colors.text} mb-2`}>Technical Details</h4>
                      <p className="text-sm text-gray-700 mb-4">{step.details}</p>
                      
                      {/* Try It Link */}
                      {step.link && (
                        <Link
                          to={step.link.path}
                          className={`inline-flex items-center gap-2 px-4 py-2 bg-white border-2 ${colors.border} rounded-lg text-sm font-semibold ${colors.text} hover:bg-gray-50 transition-all`}
                        >
                          <span>{step.link.label}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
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
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-6 text-center">Why TOTP is Secure</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="text-center">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-300">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Try It Yourself */}
      <div className="mt-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to Try It?</h2>
        <p className="text-gray-600 mb-6">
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
            className="px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Scan a QR Code
          </a>
          <a
            href="/clock-sync"
            className="px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Check Clock Sync
          </a>
        </div>
      </div>
    </div>
  );
};