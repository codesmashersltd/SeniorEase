import { Link } from 'react-router-dom';
import { CheckCircle2, Info, CreditCard, Landmark, ShieldCheck, FileText } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import JoinModal from '../components/JoinModal';
import pricingHeroImage from '../assets/images/seniors_pricing_hero_1784468020091.jpg';
import { usePageMeta } from '../hooks/usePageMeta';

export default function Pricing() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ name: string; price: string } | null>(null);

  usePageMeta(
    "Simple Pricing Plans | SeniorEase - Digital Support & Education",
    "Explore simple and clear monthly pricing plans for SeniorEase digital education and SeniorEase subscriptions. Choose from Essential Care (£9.99/mo), Plus Care (£17.99/mo), or Family Care (£29.99/mo) support tiers."
  );

  // Structured Data (JSON-LD) for Search Engines and AI bots to parse pricing accurately
  const pricingSchema = {
    "@context": "https://schema.org",
    "@type": "ProductCollection",
    "name": "SeniorEase Subscription Plans",
    "description": "Digital education and technology support subscriptions designed to help senior citizens become confident using everyday technology.",
    "provider": {
      "@type": "Organization",
      "name": "SeniorEase",
      "url": "https://www.senioreease.com",
      "email": "support@senioreease.com",
      "telephone": "+443304010019"
    },
    "itemListElement": [
      {
        "@type": "Product",
        "name": "Essential Care",
        "description": "Basic software platform access for occasional learning. Up to 2 support requests per month. Support via phone, WhatsApp, or email.",
        "offers": {
          "@type": "Offer",
          "price": "9.99",
          "priceCurrency": "GBP",
          "priceSpecification": {
            "@type": "UnitPriceSpecification",
            "price": "9.99",
            "priceCurrency": "GBP",
            "unitText": "Month",
            "referenceQuantity": {
              "@type": "QuantitativeValue",
              "value": "1",
              "unitCode": "MON"
            }
          },
          "url": "https://www.senioreease.com/pricing"
        }
      },
      {
        "@type": "Product",
        "name": "Plus Care",
        "description": "Full portal access for seniors who need more regular support. Up to 5 support requests per month and 1 scheduled support call.",
        "offers": {
          "@type": "Offer",
          "price": "17.99",
          "priceCurrency": "GBP",
          "priceSpecification": {
            "@type": "UnitPriceSpecification",
            "price": "17.99",
            "priceCurrency": "GBP",
            "unitText": "Month",
            "referenceQuantity": {
              "@type": "QuantitativeValue",
              "value": "1",
              "unitCode": "MON"
            }
          },
          "url": "https://www.senioreease.com/pricing"
        }
      },
      {
        "@type": "Product",
        "name": "Family Care",
        "description": "Multi-user software access designed for families to support a loved one with priority handling, monthly check-ins, and video call setup assistance.",
        "offers": {
          "@type": "Offer",
          "price": "29.99",
          "priceCurrency": "GBP",
          "priceSpecification": {
            "@type": "UnitPriceSpecification",
            "price": "29.99",
            "priceCurrency": "GBP",
            "unitText": "Month",
            "referenceQuantity": {
              "@type": "QuantitativeValue",
              "value": "1",
              "unitCode": "MON"
            }
          },
          "url": "https://www.senioreease.com/pricing"
        }
      }
    ]
  };

  const handleGetStarted = (name: string, price: string) => {
    setSelectedPlan({ name, price });
    setIsModalOpen(true);
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring", stiffness: 100, damping: 15 } 
    }
  };

  return (
    <div className="flex flex-col overflow-hidden" id="pricing-page-wrapper">
      {/* Structured data injection for SEO & AI Crawlers */}
      <script 
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema) }}
      />
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-950 to-teal-950 text-white py-16 md:py-28 overflow-hidden border-b border-teal-900/40">
        {/* Subtle background glow */}
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[300px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Column: Text */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-7 text-center lg:text-left"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/20 text-teal-300 font-semibold text-sm mb-6 border border-teal-500/30 backdrop-blur-md shadow-sm">
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
                Transparent Subscriptions
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 tracking-tight text-white leading-[1.1]">
                Simple <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300">Plans</span>
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl text-teal-100/90 font-medium leading-relaxed max-w-2xl mx-auto lg:mx-0 mb-8">
                Choose the level of support that suits you or your loved one best. Our plans are designed to provide calm, practical digital learning on a monthly basis.
              </p>
              
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs sm:text-sm text-teal-200/80 font-semibold">
                <span className="flex items-center gap-1.5 bg-white/5 px-3.5 py-2 rounded-xl border border-white/10">
                  <CheckCircle2 size={16} className="text-teal-400" /> Cancel Anytime
                </span>
                <span className="flex items-center gap-1.5 bg-white/5 px-3.5 py-2 rounded-xl border border-white/10">
                  <CheckCircle2 size={16} className="text-teal-400" /> No Hidden Fees
                </span>
                <span className="flex items-center gap-1.5 bg-white/5 px-3.5 py-2 rounded-xl border border-white/10">
                  <CheckCircle2 size={16} className="text-teal-400" /> No Setup Costs
                </span>
              </div>
            </motion.div>

            {/* Right Column: Hero Image Fully Displayed */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                {/* Decorative border frame effect */}
                <div className="absolute -inset-1.5 bg-gradient-to-r from-teal-500/40 via-emerald-500/30 to-teal-500/40 rounded-[2rem] blur-md opacity-75"></div>
                
                <div className="relative rounded-[1.75rem] overflow-hidden shadow-2xl bg-slate-800 border border-teal-400/30 aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3]">
                  <img 
                    src={pricingHeroImage} 
                    alt="Happy seniors enjoying their afternoon with ease of mind" 
                    className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-[1.75rem]"></div>
                </div>

                {/* Floating badge */}
                <div className="absolute -bottom-4 -left-4 sm:left-4 bg-slate-900/95 text-white p-3.5 sm:p-4 rounded-2xl border border-teal-500/30 shadow-xl flex items-center gap-3 backdrop-blur-md">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center text-teal-300 font-bold text-lg shrink-0">
                    🏷️
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold text-teal-300 uppercase tracking-wider">Month-to-Month</div>
                    <div className="text-xs sm:text-sm font-semibold text-gray-200">100% flexible & secure</div>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-24 bg-gray-50">
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          
          {/* Transparent Stripe Invoice & BACS Direct Debit Timing Banner */}
          <div className="mb-12 max-w-4xl mx-auto bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-400/30 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shrink-0">
                🏦
              </div>
              <div>
                <div className="inline-block bg-emerald-400 text-slate-950 text-xs font-black uppercase tracking-wider px-3 py-0.5 rounded-full mb-1 shadow-xs">
                  Clear Billing &amp; BACS Timing
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  Monthly Subscriptions via Stripe Card or UK BACS Direct Debit
                </h3>
                <p className="text-sm text-emerald-100 font-medium mt-1 leading-relaxed">
                  After registration, we email your official Stripe invoice (with a 7-day payment due date). <strong>Setting up a BACS Direct Debit mandate does not collect money immediately</strong> when you enter bank details—it authorises Stripe to collect once submitted. Under Stripe Bacs clearing rules, first payment confirmation takes <strong>approximately 7 business days for a new mandate</strong> (or <strong>approximately 4 business days with an existing mandate</strong>), and membership activates upon payment confirmation.
                </p>
              </div>
            </div>
          </div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid md:grid-cols-3 gap-8 w-full max-w-[1920px] mx-auto"
          >
            
            {/* Essential Plan */}
            <motion.div 
              variants={cardVariants}
              whileHover={{ y: -8, transition: { duration: 0.3 } }}
              className="bg-white rounded-3xl shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-200 p-8 flex flex-col relative"
            >

              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2 uppercase tracking-wide">Essential Care</h2>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-4xl font-bold text-gray-900">£9.99</span>
                  <span className="text-gray-500 font-medium">/ month</span>
                </div>
                <p className="text-gray-600 font-medium">Basic software platform access for occasional learning</p>
              </div>
              
              <div className="mb-8 flex-grow">
                <p className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Includes:</p>
                <ul className="space-y-4">
                  {[
                    'Up to 2 support requests per month',
                    'Support via phone, WhatsApp, or email ',
                    'Education on common digital issues ',
                    'Access during standard support hours ',
                    'General scam awareness guidance'
                  ].map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 size={20} className="text-teal-600 shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-xl mb-8 text-sm text-gray-700 space-y-2.5 border border-gray-100">
                <p><span className="font-bold text-gray-900">Best for:</span> Seniors who only need light support from time to time.</p>
                <div className="border-t border-gray-200/60 pt-2.5 mt-2 space-y-1.5 text-xs">
                  <p className="flex justify-between gap-2"><span className="text-gray-500 font-medium">Response Time:</span> <span className="font-semibold text-gray-900">Within 1-2 hours</span></p>
                  <p className="flex justify-between gap-2"><span className="text-gray-500 font-medium">Support Hours:</span> <span className="font-semibold text-gray-900">Mon–Fri, 9:00 AM – 5:30 PM (UK Time)</span></p>
                  <p className="flex justify-between gap-2 flex-col sm:flex-row sm:justify-between"><span className="text-gray-500 font-medium">Delivery:</span> <span className="font-semibold text-gray-900 text-right">Same-day software setup</span></p>
                </div>
              </div>
              
              <button 
                onClick={() => handleGetStarted('Essential Care', '£9.99')}
                className="w-full block text-center bg-white border-2 border-teal-600 text-teal-600 px-6 py-3 rounded-full font-bold hover:bg-teal-50 hover:scale-105 transition-all duration-300 cursor-pointer"
              >
                Choose Essential Care — £9.99/month
              </button>
            </motion.div>

            {/* Plus Plan */}
            <motion.div 
              variants={cardVariants}
              whileHover={{ y: -8, transition: { duration: 0.3 } }}
              className="bg-teal-900 rounded-3xl shadow-2xl border border-teal-800 p-8 flex flex-col relative transform md:-translate-y-4 z-10"
            >
              <motion.div 
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-teal-400 to-teal-500 text-white px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider shadow-lg flex items-center gap-1"
              >
                ⭐ Most Popular
              </motion.div>
              
              <div className="mb-8 mt-2">
                <h2 className="text-2xl font-bold text-white mb-2 uppercase tracking-wide">Plus Care</h2>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-4xl font-bold text-white">£17.99</span>
                  <span className="text-teal-200 font-medium">/ month</span>
                </div>
                <p className="text-teal-100 font-medium">Full portal access for seniors who need more regular support</p>
              </div>
              
              <div className="mb-8 flex-grow">
                <p className="text-sm font-bold text-teal-200 uppercase tracking-wider mb-4">Includes:</p>
                <ul className="space-y-4">
                  {[
                    'Up to 5 support requests per month',
                    'Support via phone, WhatsApp, or email ',
                    'Email and login assistance',
                    'Ongoing educate on common digital tasks ',
                    'Scam awareness guidance',
                    '1 scheduled support call per month'
                  ].map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 size={20} className="text-teal-400 shrink-0 mt-0.5" />
                      <span className="text-white">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-teal-800/50 p-4 rounded-xl mb-8 text-sm text-teal-100 space-y-2.5 border border-teal-700/50">
                <p><span className="font-bold text-white">Best for:</span> Seniors who need regular monthly educate on everyday digital tasks.</p>
                <div className="border-t border-teal-700/60 pt-2.5 mt-2 space-y-1.5 text-xs">
                  <p className="flex justify-between gap-2"><span className="text-teal-200 font-medium">Response Time:</span> <span className="font-semibold text-white">Within 1 hours (Priority)</span></p>
                  <p className="flex justify-between gap-2"><span className="text-teal-200 font-medium">Support Hours:</span> <span className="font-semibold text-white">Mon–Fri, 9:00 AM – 5:30 PM (UK Time)</span></p>
                  <p className="flex justify-between gap-2 flex-col sm:flex-row sm:justify-between"><span className="text-teal-200 font-medium">Delivery:</span> <span className="font-semibold text-white text-right">Setup completed under 24 hours</span></p>
                </div>
              </div>
              
              <button 
                onClick={() => handleGetStarted('Plus Care', '£17.99')}
                className="w-full block text-center bg-teal-500 text-white px-6 py-3 rounded-full font-bold hover:bg-teal-400 hover:scale-105 transition-all duration-300 shadow-lg cursor-pointer"
              >
                Choose Plus Care — £17.99/month
              </button>
            </motion.div>

            {/* Family Care Plan */}
            <motion.div 
              variants={cardVariants}
              whileHover={{ y: -8, transition: { duration: 0.3 } }}
              className="bg-white rounded-3xl shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-200 p-8 flex flex-col relative"
            >
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2 uppercase tracking-wide">Family Care</h2>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-4xl font-bold text-gray-900">£29.99</span>
                  <span className="text-gray-500 font-medium">/ month</span>
                </div>
                <p className="text-gray-600 font-medium">Multi-user software access designed for families to support a loved one</p>
              </div>
              
              <div className="mb-8 flex-grow">
                <p className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Includes:</p>
                <ul className="space-y-4">
                  {[
                    'Increased support access ',
                    'Priority handling within standard support operations ',
                    '1 monthly check-in ',
                    'Family support coordination where applicable ',
                    'Video call setup assistance',
                    'Educate on digital confidence, reminders, and communication tasks'
                  ].map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 size={20} className="text-teal-600 shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-xl mb-8 text-sm text-gray-700 space-y-2.5 border border-gray-100">
                <p><span className="font-bold text-gray-900">Best for:</span> Adult children who want regular support available for a parent or loved one.</p>
                <div className="border-t border-gray-200/60 pt-2.5 mt-2 space-y-1.5 text-xs">
                  <p className="flex justify-between gap-2"><span className="text-gray-500 font-medium">Response Time:</span> <span className="font-semibold text-gray-900">Under 30 min. (Express Priority)</span></p>
                  <p className="flex justify-between gap-2"><span className="text-gray-500 font-medium">Support Hours:</span> <span className="font-semibold text-gray-900">Mon–Fri, 9:00 AM – 5:30 PM (UK Time)</span></p>
                  <p className="flex justify-between gap-2 flex-col sm:flex-row sm:justify-between"><span className="text-gray-500 font-medium">Delivery:</span> <span className="font-semibold text-gray-900 text-right">Fast onboarding under 12 hours</span></p>
                </div>
              </div>
              
              <button 
                onClick={() => handleGetStarted('Family Care', '£29.99')}
                className="w-full block text-center bg-white border-2 border-teal-600 text-teal-600 px-6 py-3 rounded-full font-bold hover:bg-teal-50 hover:scale-105 transition-all duration-300 cursor-pointer"
              >
                Choose Family Care — £29.99/month
              </button>
            </motion.div>

          </motion.div>

          <div className="mt-12 text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-slate-800/80 border border-slate-700/80 text-teal-300 text-xs sm:text-sm font-semibold px-6 py-3 rounded-full shadow-lg backdrop-blur-sm">
              <span>🔒 Secure payments</span> • <span>🛡️ SSL encrypted</span> • <span>🇬🇧 UK-based support</span> • <span>📋 GDPR compliant</span>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Options Section */}
      <section className="py-16 bg-gray-50 border-t border-b border-gray-200">
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Payment Methods & Options</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We offer secure, flexible, and trusted payment options designed for peace of mind. Choose the payment method that suits you best.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Direct Debit */}
            <motion.div 
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-white p-8 rounded-3xl border-2 border-teal-600 shadow-md hover:shadow-xl transition-all flex flex-col relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 bg-amber-400 text-slate-950 font-black text-xs uppercase px-4 py-1 rounded-bl-2xl shadow-xs tracking-wider flex items-center gap-1 z-20">
                ⭐ Recommended • Best for Monthly Membership
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 rounded-bl-full -mr-8 -mt-8 -z-0"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6 mt-2">
                  <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-2xl flex items-center justify-center font-bold">
                    <Landmark size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-gray-900">Pay by BACS Direct Debit</h3>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Most Popular</span>
                    </div>
                    <p className="text-xs font-semibold text-teal-700 uppercase tracking-wider">Powered by Stripe</p>
                  </div>
                </div>
                
                <ul className="space-y-3.5 text-gray-700 text-sm mb-6 flex-grow">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-teal-600 mt-0.5 shrink-0" />
                    <span><strong>Mandate setup vs. payment collection:</strong> Setting up a BACS Direct Debit mandate only authorises Stripe to collect future monthly fees—money is not debited immediately when entering bank details. Once initiated via your Stripe invoice link, Bacs payments take approximately <strong>7 business days</strong> to confirm for a new mandate (or approximately <strong>4 business days</strong> with an existing mandate).</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-teal-600 mt-0.5 shrink-0" />
                    <span><strong>Highlighted Security:</strong> Your payments are protected by the UK Direct Debit Guarantee. If a payment is made in error, you're entitled to a full and immediate refund from your bank.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-teal-600 mt-0.5 shrink-0" />
                    <span><strong>Advance notice before collections:</strong> You will always receive email notification (typically 3 working days prior) before any funds leave your bank account.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-teal-600 mt-0.5 shrink-0" />
                    <span><strong>Clear cancellation process:</strong> Cancel your subscription via your My Account dashboard, by emailing support@senioreease.com, or calling +44 (0) 330 401 0019 (effective at the end of your current paid billing period). Note: cancelling a Direct Debit instruction directly at your bank stops bank collections immediately, whereas cancelling your subscription ends your SeniorEase plan cleanly.</span>
                  </li>
                </ul>

                <div className="bg-teal-50/90 border border-teal-200/80 p-4 rounded-2xl text-xs text-teal-950 leading-relaxed space-y-1.5">
                  <p className="font-bold text-teal-900 flex items-center gap-1 text-xs">
                    <span>💡 Why We Recommend BACS Direct Debit:</span>
                  </p>
                  <p className="text-teal-800">
                    "BACS Direct Debit helps us reduce payment processing costs, allowing us to keep our subscription prices affordable while providing reliable support to seniors."
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Card Payments */}
            <motion.div 
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -mr-8 -mt-8 -z-0"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center font-bold">
                    <CreditCard size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Pay by Credit / Debit Card</h3>
                    <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wider">Powered by Stripe</p>
                  </div>
                </div>

                <ul className="space-y-3.5 text-gray-700 text-sm mb-6 flex-grow">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Secure payments powered by Stripe</strong>, a world-recognized leader in bank-grade online payment processing.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Supports all major payment cards</strong> including Visa, Mastercard, Maestro, and American Express.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>256-bit SSL encryption:</strong> Your card details are securely encrypted and never stored on SeniorEase servers.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Instant automated confirmation:</strong> Immediate digital receipts and subscription activation upon payment processing.</span>
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>

          {/* Invoice Note Box */}
          <div className="bg-teal-900 text-white p-6 md:p-8 rounded-3xl shadow-md flex flex-col md:flex-row items-center gap-6 border border-teal-800">
            <div className="w-14 h-14 bg-teal-800 text-teal-300 rounded-2xl flex items-center justify-center shrink-0">
              <FileText size={28} />
            </div>
            <div>
              <h4 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                <span>Note: Invoices & Payment Links</span>
              </h4>
              <p className="text-teal-100 text-sm md:text-base leading-relaxed">
                We clearly understand that every customer has different payment preferences. <strong>We will send the invoice along with the payment link</strong> directly to your registered email address, and you can make the payment as per your desire using whichever method is most convenient for you!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Note & SLA Summary */}
      <section className="py-12 bg-white border-b border-gray-100">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
          className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <motion.div variants={fadeInUp} className="flex items-start gap-4 p-6 bg-teal-50 rounded-2xl border border-teal-100 hover:shadow-md transition-shadow h-full">
              <Info className="text-teal-600 shrink-0 mt-1" size={24} />
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Important Membership Information</h3>
                <ul className="space-y-2 text-gray-700 text-sm">
                  <li>• Support access, response times, and service scope vary by membership plan. Please review our Service Level Agreement and Terms & Conditions for full details.</li>
                  <li>• All plans are billed monthly</li>
                  <li>• Support is provided during stated support hours</li>
                  <li>• Service scope depends on the chosen plan</li>
                  <li>• Cancellation is available in accordance with our policy</li>
                </ul>
              </div>
            </motion.div>
            
            <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
              <h3 className="font-bold text-gray-900 mb-4 text-lg">Our Support Standards</h3>
              <ul className="space-y-3 text-gray-700 text-sm mb-6 flex-grow">
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-teal-600 mt-0.5 shrink-0" /> 
                  <span>Support available Monday to Friday, 9:00 AM – 5:30 PM (UK Time, GMT/BST). Support requests received outside business hours will normally be reviewed on the next working day</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-teal-600 mt-0.5 shrink-0" /> 
                  <span>Friendly support via phone, WhatsApp, and email</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-teal-600 mt-0.5 shrink-0" /> 
                  <span>Response targets vary by membership plan</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-teal-600 mt-0.5 shrink-0" /> 
                  <span>Support is provided for general digital learning and everyday online tasks</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-teal-600 mt-0.5 shrink-0" /> 
                  <span>SeniorEase is a non-medical, non-emergency support service.</span>
                </li>
              </ul>
              <div className="bg-gray-50 p-4 rounded-xl text-sm text-gray-600 italic border border-gray-100 mt-auto">
                "Support is provided during stated business hours and subject to the scope of your selected plan. Response times vary by membership plan and issue type. Please review our <Link to="/sla" className="text-teal-600 hover:underline font-medium not-italic">Service Level Agreement</Link> for full details."
              </div>
            </motion.div>
          </div>
          
          <motion.div variants={fadeInUp} className="text-center text-sm text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p>All plans are billed monthly and renew automatically until cancelled. First payment is initiated when you complete your official emailed Stripe invoice (issued with a 7-day due date upon registration). Card payments confirm immediately; if paying by BACS Direct Debit, Stripe Bacs clearing takes approximately 7 business days for a new mandate (or 4 business days with an existing mandate), and your membership activates once payment has been confirmed. You can cancel your subscription at any time from your My Account dashboard, by emailing <a href="mailto:support@senioreease.com" className="text-teal-600 hover:underline font-semibold">support@senioreease.com</a>, or by calling +44 (0) 330 401 0019. Cancellation takes effect at the end of the current paid billing period, with no further recurring payments afterward. Please see our <Link to="/refund" className="text-teal-600 hover:underline font-semibold">Refund &amp; Cancellation Policy</Link> and <Link to="/terms" className="text-teal-600 hover:underline font-semibold">Terms &amp; Conditions</Link> for full details.</p>
          </motion.div>
        </motion.div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gray-50 text-center">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Not Sure Which Plan Is Right?</h2>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            We understand that every customer’s needs are different. If you’d like to understand how SeniorEase works before subscribing, you can request a free introductory call.
          </p>
          <button
            onClick={() => {
              setSelectedPlan(null);
              setIsModalOpen(true);
            }}
            className="inline-block bg-teal-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-teal-700 hover:scale-105 transition-all duration-300 shadow-lg"
          >
            Book a Free Intro Call
          </button>
        </motion.div>
      </section>

      {/* Join Modal */}
      <JoinModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        plan={selectedPlan}
      />
    </div>
  );
}
