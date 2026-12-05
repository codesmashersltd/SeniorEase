import { Link } from 'react-router-dom';
import { Smartphone, Video, Mail, ShieldAlert, FileEdit, Users, ArrowRight, ShoppingBag, PlayCircle, Lock, Tag, MapPin, Laptop, CalendarCheck, ShieldCheck, UserCheck, HeartHandshake, Compass, Shield, Smile } from 'lucide-react';
import { motion } from 'motion/react';
import servicesHeroImage from '../assets/images/seniors_laptop_learning_1784467992551.jpg';
import { usePageMeta } from '../hooks/usePageMeta';

export default function Services() {
  usePageMeta(
    "Our Services | SeniorEase - Digital Support Platform",
    "SeniorEase provides simple digital learning, smartphone and tablet guidance, scam awareness, online account setups, and patient technology assistance tailored for UK seniors."
  );

  const services = [
    {
      icon: Smartphone,
      title: 'Smartphone & Tablet Learning',
      description: 'We educate on common device issues and everyday use, making your phone or tablet feel like a helpful tool rather than a frustration:',
      items: [
        'Basic phone settings (volume, brightness, Wi-Fi)',
        'Managing contacts and saved numbers',
        'Setting alarms, reminders, and calendar events',
        'Understanding and clearing notifications',
        'Downloading and organizing apps',
        'Freeing up storage space',
        'Adjusting text size for easier reading'
      ]
    },
    {
      icon: Video,
      title: 'WhatsApp & Video Call Support',
      description: 'Stay connected with family and friends more easily. We can educate you to navigate messaging and video apps with confidence:',
      items: [
        'Sending and receiving text messages',
        'Recording and listening to voice notes',
        'Sharing and saving photos and videos',
        'Navigating family group chats',
        'Joining video calls (Zoom, FaceTime, WhatsApp)',
        'Basic audio and video troubleshooting'
      ]
    },
    {
      icon: Mail,
      title: 'Email & Password Assistance',
      description: 'Emails, passwords, and account logins can often be confusing. We provide patient learning to keep your accounts accessible:',
      items: [
        'Reading, organizing, and deleting emails',
        'Sending emails with attachments',
        'Safe password reset guidance',
        'Account recovery and login support',
        'Unsubscribing from unwanted newsletters',
        'Creating secure, memorable passwords'
      ]
    },
    {
      icon: ShieldAlert,
      title: 'Scam Awareness & Online Safety',
      description: 'Online scams and suspicious messages are a growing concern. We provide general support to educate you to identify and avoid threats:',
      items: [
        'Identifying suspicious text messages (smishing)',
        'Spotting phishing emails',
        'Handling fake or automated phone calls',
        'Recognizing fake delivery or postal messages',
        'Dealing with urgent "account problem" alerts',
        'Safe browsing habits and what to avoid'
      ],
      note: 'We provide general awareness and guidance only and do not guarantee fraud prevention or financial recovery.'
    },
    {
      icon: ShoppingBag,
      title: 'Online Shopping & Groceries',
      description: 'Enjoy the convenience of having items delivered to your door. We guide you through the basics of safe online shopping:',
      items: [
        'Setting up supermarket delivery accounts',
        'Navigating basic online stores (e.g., Amazon)',
        'Understanding safe online payment methods',
        'Tracking parcel deliveries online',
        'Spotting secure websites (the padlock icon)',
        'Managing online subscriptions'
      ]
    },
    {
      icon: PlayCircle,
      title: 'Entertainment & Hobbies',
      description: 'Your device is a gateway to endless entertainment. Let us educate you to find and enjoy the content you love:',
      items: [
        'Navigating YouTube for videos and tutorials',
        'Setting up catch-up TV (BBC iPlayer, ITVX)',
        'Finding and listening to podcasts or radio',
        'Reading daily news online',
        'Using library apps for audiobooks (Libby, BorrowBox)',
        'Finding online games and puzzles'
      ]
    },
    {
      icon: FileEdit,
      title: 'Online Form & Digital Admin Learning',
      description: 'Many essential tasks have moved online and can feel difficult without support. We can educate you to navigate:',
      items: [
        'Navigating local council websites',
        'Understanding and filling out simple online forms',
        'Booking doctor or clinic appointments online',
        'General account access guidance',
        'Renewing licenses or memberships online',
        'Basic digital admin support'
      ]
    },
    {
      icon: Users,
      title: 'Family Support Add-On',
      description: 'This service is designed specifically for families who want extra, reliable support for a parent or loved one:',
      items: [
        'Peace of mind for adult children',
        'Coordinating family video call setups',
        'Monthly check-ins and progress updates',
        'Reassurance that learning is always a call away',
        'Assistance with setting up new devices remotely'
      ]
    }
  ];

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
    <div className="flex flex-col overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-950 to-teal-950 text-white py-16 md:py-28 overflow-hidden border-b border-teal-900/40">
        {/* Subtle background glow */}
        <div className="absolute top-1/3 left-1/3 w-[500px] h-[300px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none"></div>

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
                Interactive SaaS Features
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 tracking-tight text-white leading-[1.1]">
                Software <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300">Features</span>
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl text-teal-300 font-bold mb-4">
                Simple, friendly SaaS tools for everyday digital life
              </p>
              <p className="text-base sm:text-lg md:text-xl text-teal-100/90 font-medium leading-relaxed max-w-2xl mx-auto lg:mx-0 mb-8">
                SeniorEase's proprietary SaaS platform offers patient, ongoing support tracking, dashboard access, and ticketing for the common technology and online tasks that many seniors face every month.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 text-xs sm:text-sm text-white font-bold bg-slate-900/90 px-6 py-3.5 rounded-2xl border border-teal-500/30 backdrop-blur-md shadow-xl w-fit mx-auto lg:mx-0">
                <span className="text-teal-200 font-medium">Connect with our team via:</span>
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-2 text-teal-300">
                    <Video size={18} className="text-teal-400" /> Zoom
                  </span>
                  <span className="text-teal-500/80">•</span>
                  <span className="flex items-center gap-2 text-teal-300">
                    <Smartphone size={18} className="text-teal-400" /> WhatsApp
                  </span>
                </div>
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
                    src={servicesHeroImage} 
                    alt="Seniors learning digital skills with a laptop" 
                    className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-[1.75rem]"></div>
                </div>

                {/* Floating badge */}
                <div className="absolute -bottom-4 -left-4 sm:left-4 bg-slate-900/95 text-white p-3.5 sm:p-4 rounded-2xl border border-teal-500/30 shadow-xl flex items-center gap-3 backdrop-blur-md">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center text-teal-300 font-bold text-lg shrink-0">
                    💻
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold text-teal-300 uppercase tracking-wider">Patient & Clear</div>
                    <div className="text-xs sm:text-sm font-semibold text-gray-200">1-on-1 guided tutorials</div>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Who Can Benefit Section */}
      <section className="py-24 bg-slate-50 border-t border-b border-slate-100">
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={fadeInUp}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-100 text-teal-800 font-semibold text-sm mb-4 border border-teal-200">
              Tailored For You
            </span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6">
              Who Can Benefit?
            </h2>
            <p className="text-lg md:text-xl text-slate-600 leading-relaxed">
              Our service is built around patience, simplicity, and respect. Whether you are taking your first steps into the digital world or looking for reliable backup for a loved one, SeniorEase is designed to help.
            </p>
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {[
              {
                title: 'Older adults learning new technology',
                description: 'Perfect for seniors who want to build confidence with smartphones, tablets, or computers at their own calm, comfortable pace without feeling rushed or overwhelmed.',
                icon: <UserCheck className="text-teal-600" size={28} />
              },
              {
                title: 'Family members supporting loved ones',
                description: 'Ideal for adult children and relatives who want to ensure their parents or grandparents have dependable, friendly, UK-based customer support whenever they need assistance.',
                icon: <HeartHandshake className="text-teal-600" size={28} />
              },
              {
                title: 'People new to smartphones',
                description: 'Designed specifically for individuals who have recently switched to a smartphone or touch-screen tablet and need clear, jargon-free guidance on everyday apps and settings.',
                icon: <Smartphone className="text-teal-600" size={28} />
              },
              {
                title: 'Users needing ongoing digital guidance',
                description: 'For anyone who wants regular check-ins, continuous learning, and a reliable helping hand to answer day-to-day questions as new digital tools and updates emerge.',
                icon: <Compass className="text-teal-600" size={28} />
              },
              {
                title: 'Seniors wanting to stay safe from scams',
                description: 'Essential for older adults seeking to recognize fake emails, fraudulent text messages, and phishing attempts, ensuring they can navigate the internet securely and fearlessly.',
                icon: <Shield className="text-teal-600" size={28} />
              },
              {
                title: 'Anyone seeking patient, jargon-free support',
                description: 'For individuals who are tired of complicated technical terms and automated phone menus, offering real human conversations and respectful step-by-step explanations.',
                icon: <Smile className="text-teal-600" size={28} />
              }
            ].map((item, i) => (
              <motion.div 
                key={i}
                variants={fadeInUp}
                whileHover={{ y: -5 }}
                className="bg-white p-8 rounded-2xl border border-slate-200/80 hover:border-teal-500/50 transition-all duration-300 shadow-sm hover:shadow-md flex flex-col"
              >
                <div className="w-14 h-14 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center mb-6 shrink-0">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                <p className="text-slate-600 leading-relaxed text-base flex-1">{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-24 bg-gray-50">
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={fadeInUp}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-100 text-teal-800 font-semibold text-sm mb-4 border border-teal-200">
              What We Do
            </span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6">
              Services We Offer
            </h2>
            <p className="text-lg md:text-xl text-slate-600 leading-relaxed">
              Explore our comprehensive range of patient, step-by-step digital learning and support services designed to keep you connected, secure, and confident.
            </p>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid md:grid-cols-2 gap-8 lg:gap-10"
          >
            {services.map((service, index) => (
              <motion.div 
                key={index} 
                variants={cardVariants}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className="bg-white p-8 md:p-10 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col h-full group"
              >
                <div className="bg-teal-50 group-hover:bg-teal-100 transition-colors duration-300 w-20 h-20 rounded-2xl flex items-center justify-center text-teal-600 mb-8">
                  <service.icon size={40} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-teal-700 transition-colors duration-300">{service.title}</h2>
                <p className="text-lg text-gray-600 mb-8 leading-relaxed">{service.description}</p>
                
                <ul className="space-y-4 mb-8 flex-grow">
                  {service.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-4">
                      <div className="w-2 h-2 rounded-full bg-teal-500 mt-2.5 shrink-0"></div>
                      <span className="text-gray-700 text-lg">{item}</span>
                    </li>
                  ))}
                </ul>

                {service.note && (
                  <div className="bg-amber-50 border border-amber-100 p-5 rounded-2xl mt-auto">
                    <p className="text-sm text-amber-800 font-medium leading-relaxed">
                      <span className="font-bold">Important Note:</span> {service.note}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>

          {/* Banking Security Statement */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={fadeInUp}
            className="mt-12 bg-teal-50 border-2 border-teal-200 rounded-3xl p-8 md:p-10 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                <ShieldCheck size={30} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Your Security Comes First</h3>
                <p className="text-lg text-gray-700 leading-relaxed">
                  SeniorEase provides guidance and education to help customers use online banking safely. We will never ask customers to disclose their banking passwords, PINs or one-time passcodes. Customers always remain in control of their accounts and financial transactions.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why Customers Choose SeniorEase Trust Panel */}
      <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 relative z-10">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={fadeInUp}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/20 text-teal-300 font-semibold text-sm mb-4 border border-teal-500/30">
              Trusted Digital Assistance
            </span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-6">
              Why customers choose SeniorEase
            </h2>
            <p className="text-lg md:text-xl text-slate-300 leading-relaxed">
              We provide calm, patient software tools and practical digital education designed specifically for seniors and their families across the UK. Here is what sets our service apart.
            </p>
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {[
              {
                title: 'Secure customer portal',
                description: 'Access your centralized SeniorEase dashboard with complete peace of mind. Our online portal uses bank-grade encryption so you can safely log support requests, track learning progress, and manage family accounts in one secure place.',
                icon: <Lock className="text-teal-400" size={28} />
              },
              {
                title: 'Transparent monthly billing',
                description: 'Enjoy straightforward, predictable monthly pricing with zero surprises. What you see on our pricing plans is exactly what you pay—no hidden call-out fees, no setup extras, and no confusing billing cycles.',
                icon: <Tag className="text-teal-400" size={28} />
              },
              {
                title: 'Dedicated UK support',
                description: 'Every phone call, email, and WhatsApp query is answered by our friendly, patient support team based right here in the UK. You will always speak with a calm human who explains things clearly without technical jargon.',
                icon: <MapPin className="text-teal-400" size={28} />
              },
              {
                title: 'Non-medical digital assistance',
                description: 'We specialize exclusively in practical technology education and everyday software support. From smartphones and tablets to online shopping and video calling, we make digital tools accessible without overstepping into medical or personal care.',
                icon: <Laptop className="text-teal-400" size={28} />
              },
              {
                title: 'Cancel anytime',
                description: 'We believe in earning your trust every single month. Our subscriptions come with zero long-term contracts or complicated lock-in periods, allowing you or your family to upgrade, downgrade, or cancel your plan at any time with total ease.',
                icon: <CalendarCheck className="text-teal-400" size={28} />
              },
              {
                title: 'Privacy-focused service',
                description: 'We treat your personal data and family communications with the highest level of respect. Adhering strictly to UK GDPR standards, we never sell your information or share your private details with third parties.',
                icon: <ShieldCheck className="text-teal-400" size={28} />
              }
            ].map((item, i) => (
              <motion.div 
                key={i}
                variants={fadeInUp}
                whileHover={{ y: -5 }}
                className="bg-slate-800/80 p-8 rounded-2xl border border-slate-700/80 hover:border-teal-500/50 transition-all duration-300 shadow-lg flex flex-col"
              >
                <div className="w-14 h-14 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mb-6 shrink-0">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                <p className="text-slate-300 leading-relaxed text-base flex-1">{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-white text-center relative overflow-hidden">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 relative z-10"
        >
          <motion.h2 variants={fadeInUp} className="text-4xl md:text-5xl font-bold text-gray-900 mb-8 tracking-tight">Choose the Right Monthly Plan</motion.h2>
          <motion.p variants={fadeInUp} className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Ready to get started? Review our simple, transparent pricing plans and find the perfect level of support for you or your loved one.
          </motion.p>
          <motion.div variants={fadeInUp}>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-3 bg-teal-600 text-white px-10 py-5 rounded-full font-bold text-lg hover:bg-teal-500 hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-teal-500/30"
            >
              View Pricing Plans <ArrowRight size={24} />
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
