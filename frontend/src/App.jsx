import React, { useState, useEffect } from 'react';
import './App.css';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { 
  Play, Users, Heart, Zap, Camera, Mic, Wrench, Palette, 
  BookOpen, Award, Clock, MapPin, Mail, Phone, User, LogIn,
  Menu, X, ChevronRight, Star, TrendingUp, Shield, Code
} from 'lucide-react';

import StreamingModal from './components/StreamingModal';
import StreamingDashboard from './components/StreamingDashboard';
import DonationModal from './components/DonationModal';
import DonationStats from './components/DonationStats';
import AuthModal from './components/AuthModal';
import MemberDashboard from './components/MemberDashboard';
import HostClassModal from './components/HostClassModal';
import ProgramsPage from './components/ProgramsPage';

// Import images
import steamEducationHero from './assets/steam-education-hero.jpg';
import threeDPrintingClassroom from './assets/3d-printing-classroom.jpg';
import streamingSetup from './assets/streaming-setup.jpg';
import liveStreamingStudio from './assets/live-streaming-studio.jpeg';
import donationSupport from './assets/donation-support.jpg';
import communitySupport from './assets/community-support.jpg';

function App() {
  const [isStreamingModalOpen, setIsStreamingModalOpen] = useState(false);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isHostClassModalOpen, setIsHostClassModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState('home'); // 'home', 'dashboard', 'programs'
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    // Check for existing authentication on app load
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('user_data');
    
    if (token && userData) {
      try {
        // Verify token is still valid
        const response = await fetch('/api/auth/verify-token', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.valid) {
            setUser(JSON.parse(userData));
          } else {
            // Token invalid, clear storage
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user_data');
          }
        }
      } catch (error) {
        console.error('Error verifying token:', error);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
      }
    }
  };

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    setUser(null);
    setCurrentView('home');
  };

  const handleNavigation = (view) => {
    setCurrentView(view);
    setIsMenuOpen(false);
  };

  const programs = [
    {
      title: "3D Design & Fabrication",
      description: "Learn the fundamentals of 3D modeling, printing, and fabrication techniques to bring creative ideas to life.",
      icon: <Wrench className="w-6 h-6" />,
      category: "Technology"
    },
    {
      title: "Audio Production",
      description: "Master the art of sound recording, editing, and mixing for music, podcasts, and media production.",
      icon: <Mic className="w-6 h-6" />,
      category: "Media"
    },
    {
      title: "Art & Design",
      description: "Develop skills in graphic design, digital illustration, and branding using industry-standard tools.",
      icon: <Palette className="w-6 h-6" />,
      category: "Creative"
    },
    {
      title: "Film & Television Production",
      description: "Train in cinematography, directing, screenwriting, and video editing to create compelling projects.",
      icon: <Camera className="w-6 h-6" />,
      category: "Media"
    },
    {
      title: "Podcast & Streaming Production",
      description: "Master audio recording, live broadcasting, and digital storytelling for online content creation.",
      icon: <Mic className="w-6 h-6" />,
      category: "Streaming"
    },
    {
      title: "Marketing & Brand Strategy",
      description: "Learn how to develop, promote, and grow a brand using digital marketing strategies.",
      icon: <TrendingUp className="w-6 h-6" />,
      category: "Business"
    }
  ];

  const certifications = [
    {
      title: "OSHA 30 Construction Certification",
      duration: "30 hours",
      description: "Workplace Safety & Hazard Prevention training for construction environments.",
      icon: <Shield className="w-8 h-8" />
    },
    {
      title: "ServSafe Food Safety Training",
      duration: "8 hours", 
      description: "Master safe food handling and sanitation practices for food service industry.",
      icon: <Heart className="w-8 h-8" />
    },
    {
      title: "Part 107 Drone Certification",
      duration: "20 hours",
      description: "Become a certified commercial drone pilot with comprehensive training.",
      icon: <Zap className="w-8 h-8" />
    }
  ];

  // Render member dashboard if user is logged in and on dashboard view
  if (user && currentView === 'dashboard') {
    return (
      <>
        <MemberDashboard 
          user={user} 
          onLogout={handleLogout}
          onHostClass={() => setIsHostClassModalOpen(true)}
        />
        <HostClassModal
          isOpen={isHostClassModalOpen}
          onClose={() => setIsHostClassModalOpen(false)}
          onClassCreated={(classData) => {
            console.log('Class created:', classData);
            setIsHostClassModalOpen(false);
          }}
        />
      </>
    );
  }

  // Render programs page
  if (currentView === 'programs') {
    return (
      <div>
        {/* Navigation Header */}
        <nav className="bg-black bg-opacity-90 backdrop-blur-md fixed w-full z-50 border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div 
                className="text-2xl font-bold text-white cursor-pointer"
                onClick={() => handleNavigation('home')}
              >
                Digi2U
              </div>
              
              <div className="hidden md:flex items-center space-x-8">
                <button 
                  onClick={() => handleNavigation('home')}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Home
                </button>
                <button 
                  onClick={() => handleNavigation('programs')}
                  className="text-white font-medium"
                >
                  Programs
                </button>
                <button 
                  onClick={() => handleNavigation('home')}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Streaming
                </button>
                <button 
                  onClick={() => handleNavigation('home')}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  About
                </button>
                <button 
                  onClick={() => handleNavigation('home')}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Contact
                </button>
                
                {user ? (
                  <button 
                    onClick={() => handleNavigation('dashboard')}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
                  >
                    Dashboard
                  </button>
                ) : (
                  <button 
                    onClick={() => setIsAuthModalOpen(true)}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login</span>
                  </button>
                )}
                
                <button 
                  onClick={() => setIsDonationModalOpen(true)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
                >
                  Donate
                </button>
              </div>

              <button 
                className="md:hidden text-white"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </nav>

        <ProgramsPage onJoinClass={(classData) => {
          if (user) {
            console.log('Joining class:', classData);
          } else {
            setIsAuthModalOpen(true);
          }
        }} />

        {/* Modals */}
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />
        <DonationModal
          isOpen={isDonationModalOpen}
          onClose={() => setIsDonationModalOpen(false)}
        />
      </div>
    );
  }

  // Main home page
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="bg-black bg-opacity-90 backdrop-blur-md fixed w-full z-50 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="text-2xl font-bold text-white">Digi2U</div>
            
            <div className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => handleNavigation('home')}
                className="text-white font-medium"
              >
                Home
              </button>
              <button 
                onClick={() => handleNavigation('programs')}
                className="text-gray-300 hover:text-white transition-colors"
              >
                Programs
              </button>
              <a href="#streaming" className="text-gray-300 hover:text-white transition-colors">Streaming</a>
              <a href="#about" className="text-gray-300 hover:text-white transition-colors">About</a>
              <a href="#contact" className="text-gray-300 hover:text-white transition-colors">Contact</a>
              
              {user ? (
                <button 
                  onClick={() => handleNavigation('dashboard')}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2"
                >
                  <User className="w-4 h-4" />
                  <span>{user.first_name}</span>
                </button>
              ) : (
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </button>
              )}
              
              <button 
                onClick={() => setIsDonationModalOpen(true)}
                className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Donate
              </button>
            </div>

            <button 
              className="md:hidden text-white"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile menu */}
          {isMenuOpen && (
            <div className="md:hidden bg-black border-t border-gray-800">
              <div className="px-2 pt-2 pb-3 space-y-1">
                <button 
                  onClick={() => handleNavigation('home')}
                  className="block px-3 py-2 text-white font-medium w-full text-left"
                >
                  Home
                </button>
                <button 
                  onClick={() => handleNavigation('programs')}
                  className="block px-3 py-2 text-gray-300 hover:text-white w-full text-left"
                >
                  Programs
                </button>
                <a href="#streaming" className="block px-3 py-2 text-gray-300 hover:text-white">Streaming</a>
                <a href="#about" className="block px-3 py-2 text-gray-300 hover:text-white">About</a>
                <a href="#contact" className="block px-3 py-2 text-gray-300 hover:text-white">Contact</a>
                
                {user ? (
                  <button 
                    onClick={() => handleNavigation('dashboard')}
                    className="block w-full text-left px-3 py-2 bg-blue-600 text-white rounded-lg font-medium"
                  >
                    Dashboard
                  </button>
                ) : (
                  <button 
                    onClick={() => setIsAuthModalOpen(true)}
                    className="block w-full text-left px-3 py-2 bg-blue-600 text-white rounded-lg font-medium"
                  >
                    Login
                  </button>
                )}
                
                <button 
                  onClick={() => setIsDonationModalOpen(true)}
                  className="block w-full text-left px-3 py-2 bg-red-600 text-white rounded-lg font-medium"
                >
                  Donate
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section 
        className="relative min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(${steamEducationHero})`
        }}
      >
        <div className="text-center max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
            Teaching Tomorrow's Technology Today
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Join the movement changing education. Start learning cutting-edge skills in STEAM fields, 
            curated by our community of innovators and educators.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => handleNavigation('programs')}
              className="bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white px-8 py-4 text-lg font-semibold rounded-lg transition-all duration-300 transform hover:scale-105"
            >
              <Play className="w-5 h-5 mr-2" />
              Start Learning
            </Button>
            <Button 
              onClick={() => user ? handleNavigation('dashboard') : setIsAuthModalOpen(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-4 text-lg font-semibold rounded-lg transition-all duration-300 transform hover:scale-105"
            >
              <Users className="w-5 h-5 mr-2" />
              Join Community
            </Button>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Empowering Communities Through STEAM Education
            </h2>
            <p className="text-lg text-gray-300 max-w-4xl mx-auto">
              Digi2U is a 501(c)(3) tax-exempt nonprofit organization that prepares individuals with hands-on training 
              in STEAM (Science, Technology, Engineering, Arts, and Math) fields. We focus on the needs of those in the 
              community looking for opportunity to develop themselves with a specialized skillset to start their own 
              business or become fully employed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Zap className="w-8 h-8" />,
                title: "Access to Technology",
                description: "Cutting-edge tools for all"
              },
              {
                icon: <BookOpen className="w-8 h-8" />,
                title: "Skill Building", 
                description: "Hands-on training opportunities"
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: "Empowerment",
                description: "Skill set building and job creation"
              },
              {
                icon: <Heart className="w-8 h-8" />,
                title: "Sustainability",
                description: "Building Maker-spaces in communities"
              }
            ].map((item, index) => (
              <Card key={index} className="bg-gray-800 border-gray-700 text-center hover:bg-gray-750 transition-colors">
                <CardHeader>
                  <div className="mx-auto mb-4 p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full w-fit">
                    {item.icon}
                  </div>
                  <CardTitle className="text-white">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-300">{item.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Programs Section */}
      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Our Programs
            </h2>
            <p className="text-lg text-gray-300 max-w-3xl mx-auto">
              Discover hands-on training programs designed to prepare you for tomorrow's technology landscape
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {programs.map((program, index) => (
              <Card key={index} className="bg-gray-900 border-gray-700 hover:bg-gray-800 transition-all duration-300 group">
                <CardHeader>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                      {program.icon}
                    </div>
                    <Badge variant="secondary" className="bg-gray-700 text-gray-300">
                      {program.category}
                    </Badge>
                  </div>
                  <CardTitle className="text-white group-hover:text-blue-400 transition-colors">
                    {program.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-300 mb-4">
                    {program.description}
                  </CardDescription>
                  <Button 
                    onClick={() => handleNavigation('programs')}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                  >
                    Learn More
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button 
              onClick={() => handleNavigation('programs')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 text-lg font-semibold"
            >
              View All Programs
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Streaming Section */}
      <section id="streaming" className="py-20 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Broadcast Your Knowledge
              </h2>
              <p className="text-lg text-gray-300 mb-8">
                Join our streaming community where members can broadcast live educational content, share their expertise, 
                and connect with learners worldwide. Our platform provides professional-grade streaming tools for 
                educators and content creators.
              </p>
              
              <div className="space-y-4 mb-8">
                {[
                  "HD live streaming capabilities",
                  "Interactive audience engagement", 
                  "Professional audio/video tools"
                ].map((feature, index) => (
                  <div key={index} className="flex items-center">
                    <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mr-3"></div>
                    <span className="text-gray-300">{feature}</span>
                  </div>
                ))}
              </div>

              <Button 
                onClick={() => setIsStreamingModalOpen(true)}
                className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-8 py-3 text-lg font-semibold"
              >
                <Camera className="w-5 h-5 mr-2" />
                Start Streaming
              </Button>
            </div>
            
            <div className="relative">
              <img 
                src={liveStreamingStudio} 
                alt="Live streaming studio setup"
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-2xl"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Streams */}
      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Live Streams
            </h2>
            <p className="text-lg text-gray-300">
              Join live educational broadcasts from our community
            </p>
          </div>

          <StreamingDashboard />
        </div>
      </section>

      {/* Certifications Section */}
      <section className="py-20 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Certification Programs
            </h2>
            <p className="text-lg text-gray-300 max-w-3xl mx-auto">
              Earn industry-recognized certifications that validate your skills and enhance your career prospects
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {certifications.map((cert, index) => (
              <Card key={index} className="bg-gray-900 border-gray-700 hover:bg-gray-800 transition-colors">
                <CardHeader>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg">
                      {cert.icon}
                    </div>
                    <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                      {cert.duration}
                    </Badge>
                  </div>
                  <CardTitle className="text-white">{cert.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-300">
                    {cert.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Donation Section */}
      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <img 
                src={donationSupport} 
                alt="Community support and donations"
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-2xl"></div>
            </div>
            
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Support Our Mission
              </h2>
              <p className="text-lg text-gray-300 mb-8">
                Your donation helps us provide cutting-edge technology training to underserved communities. 
                Every contribution makes a direct impact on someone's future career and life opportunities.
              </p>
              
              <div className="space-y-4 mb-8">
                {[
                  "Support STEAM education initiatives",
                  "Fund community maker-spaces",
                  "Provide technology access for all"
                ].map((impact, index) => (
                  <div key={index} className="flex items-center">
                    <div className="w-2 h-2 bg-gradient-to-r from-red-500 to-pink-500 rounded-full mr-3"></div>
                    <span className="text-gray-300">{impact}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => setIsDonationModalOpen(true)}
                  className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-8 py-3 text-lg font-semibold"
                >
                  <Heart className="w-5 h-5 mr-2" />
                  Donate Now
                </Button>
                <Button 
                  onClick={() => setIsDonationModalOpen(true)}
                  variant="outline" 
                  className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-8 py-3 text-lg font-semibold"
                >
                  Monthly Giving
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Donation Stats */}
      <section className="py-20 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <DonationStats />
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Get in Touch
            </h2>
            <p className="text-lg text-gray-300 max-w-3xl mx-auto">
              Ready to start your journey in STEAM education? Have questions about our programs? 
              We're here to help you take the next step.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-gray-900 border-gray-700 text-center">
              <CardHeader>
                <div className="mx-auto mb-4 p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full w-fit">
                  <MapPin className="w-6 h-6" />
                </div>
                <CardTitle className="text-white">Visit Us</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-300">
                  317 Pacific Avenue<br />
                  Jersey City, NJ 07304
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-700 text-center">
              <CardHeader>
                <div className="mx-auto mb-4 p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full w-fit">
                  <Phone className="w-6 h-6" />
                </div>
                <CardTitle className="text-white">Call Us</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-300">
                  +1-201-374-3553
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-700 text-center">
              <CardHeader>
                <div className="mx-auto mb-4 p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full w-fit">
                  <Mail className="w-6 h-6" />
                </div>
                <CardTitle className="text-white">Email Us</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-300">
                  support@digi2u.org
                </CardDescription>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-12">
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 text-lg font-semibold">
              Contact Us Today
            </Button>
          </div>
        </div>
      </section>

      {/* Modals */}
      <StreamingModal
        isOpen={isStreamingModalOpen}
        onClose={() => setIsStreamingModalOpen(false)}
      />

      <DonationModal
        isOpen={isDonationModalOpen}
        onClose={() => setIsDonationModalOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <HostClassModal
        isOpen={isHostClassModalOpen}
        onClose={() => setIsHostClassModalOpen(false)}
        onClassCreated={(classData) => {
          console.log('Class created:', classData);
          setIsHostClassModalOpen(false);
        }}
      />
    </div>
  );
}

export default App;

