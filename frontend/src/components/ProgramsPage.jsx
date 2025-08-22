import React, { useState, useEffect } from 'react';
import { 
  Code, Palette, Wrench, TrendingUp, ChevronRight, 
  Clock, Users, Award, BookOpen, Play, Star,
  Monitor, Headphones, Camera, Gamepad2, Cpu,
  Shield, Database, Bot, Zap, Building
} from 'lucide-react';

const ProgramsPage = ({ onJoinClass }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const programCategories = [
    {
      id: 'technology',
      name: 'Technology',
      icon: Code,
      color: 'blue',
      description: 'Programming, cybersecurity, data science, and emerging technologies',
      programs: [
        {
          id: '3d-design',
          title: '3D Design & Fabrication',
          icon: Monitor,
          description: 'Master the art of 3D modeling, printing, and digital fabrication. Learn industry-standard software and bring your creative ideas to life.',
          duration: '12 weeks',
          level: 'Beginner to Advanced',
          skills: ['3D Modeling', 'CAD Design', '3D Printing', 'Prototyping', 'Digital Fabrication'],
          careerPaths: ['Product Designer', '3D Artist', 'Prototype Engineer', 'Industrial Designer'],
          prerequisites: 'Basic computer skills',
          certification: 'Autodesk Certified User',
          overview: 'This comprehensive program introduces students to the exciting world of 3D design and fabrication. Starting with fundamental concepts of 3D modeling, students will progress through advanced techniques using industry-standard software like Fusion 360, Blender, and SolidWorks. The curriculum covers everything from basic shape creation to complex assemblies, preparing students for careers in product design, engineering, and digital art.',
          curriculum: [
            'Introduction to 3D Concepts and Coordinate Systems',
            'Basic 3D Modeling Techniques and Tools',
            'Advanced Modeling: Surfaces, Solids, and Assemblies',
            '3D Printing Technologies and Materials',
            'Digital Fabrication and CNC Machining',
            'Product Design and Prototyping',
            'Portfolio Development and Industry Applications'
          ]
        },
        {
          id: 'programming',
          title: 'Programming & Software Development',
          icon: Code,
          description: 'Learn to code from scratch and build real-world applications. Master multiple programming languages and development frameworks.',
          duration: '16 weeks',
          level: 'Beginner to Advanced',
          skills: ['Python', 'JavaScript', 'React', 'Node.js', 'Database Design', 'API Development'],
          careerPaths: ['Software Developer', 'Web Developer', 'Full-Stack Engineer', 'Mobile App Developer'],
          prerequisites: 'None - starts from basics',
          certification: 'Full-Stack Developer Certificate',
          overview: 'Our comprehensive programming bootcamp takes students from complete beginners to job-ready developers. The curriculum is designed around real-world projects and industry best practices, ensuring graduates have the practical skills needed to succeed in today\'s tech industry.',
          curriculum: [
            'Programming Fundamentals with Python',
            'Web Development with HTML, CSS, and JavaScript',
            'Frontend Frameworks: React and Modern JavaScript',
            'Backend Development with Node.js and Express',
            'Database Design and Management',
            'API Development and Integration',
            'Version Control with Git and Deployment',
            'Capstone Project and Portfolio Development'
          ]
        },
        {
          id: 'cybersecurity',
          title: 'Cybersecurity & Network Administration',
          icon: Shield,
          description: 'Protect digital assets and secure networks. Learn ethical hacking, security protocols, and incident response.',
          duration: '14 weeks',
          level: 'Intermediate to Advanced',
          skills: ['Network Security', 'Ethical Hacking', 'Incident Response', 'Risk Assessment', 'Compliance'],
          careerPaths: ['Security Analyst', 'Network Administrator', 'Ethical Hacker', 'Security Consultant'],
          prerequisites: 'Basic networking knowledge',
          certification: 'CompTIA Security+ Prep',
          overview: 'In an increasingly connected world, cybersecurity professionals are in high demand. This program provides hands-on training in protecting digital infrastructure, identifying vulnerabilities, and responding to security incidents.',
          curriculum: [
            'Network Fundamentals and Security Principles',
            'Threat Assessment and Vulnerability Analysis',
            'Ethical Hacking and Penetration Testing',
            'Security Tools and Technologies',
            'Incident Response and Forensics',
            'Compliance and Risk Management',
            'Advanced Security Topics and Emerging Threats'
          ]
        },
        {
          id: 'data-science',
          title: 'Data Science & Analytics',
          icon: Database,
          description: 'Extract insights from data using statistical analysis, machine learning, and visualization techniques.',
          duration: '12 weeks',
          level: 'Intermediate',
          skills: ['Python', 'SQL', 'Machine Learning', 'Data Visualization', 'Statistical Analysis'],
          careerPaths: ['Data Scientist', 'Data Analyst', 'Business Intelligence Analyst', 'ML Engineer'],
          prerequisites: 'Basic math and statistics',
          certification: 'Data Science Professional Certificate',
          overview: 'Transform raw data into actionable insights. This program combines statistical theory with practical programming skills to prepare students for the growing field of data science.',
          curriculum: [
            'Data Science Fundamentals and Python Programming',
            'Statistical Analysis and Hypothesis Testing',
            'Data Cleaning and Preprocessing',
            'Machine Learning Algorithms and Applications',
            'Data Visualization and Storytelling',
            'Big Data Technologies and Tools',
            'Capstone Project: End-to-End Data Science Solution'
          ]
        },
        {
          id: 'robotics',
          title: 'Robotics & Automation',
          icon: Bot,
          description: 'Build and program robots for various applications. Learn automation systems and IoT development.',
          duration: '10 weeks',
          level: 'Intermediate',
          skills: ['Arduino', 'Raspberry Pi', 'Sensors', 'Actuators', 'Programming', 'Circuit Design'],
          careerPaths: ['Robotics Engineer', 'Automation Specialist', 'IoT Developer', 'Control Systems Engineer'],
          prerequisites: 'Basic programming knowledge',
          certification: 'Robotics Fundamentals Certificate',
          overview: 'Explore the fascinating world of robotics and automation. Students will build real robots while learning the principles of mechanical design, electronics, and programming.',
          curriculum: [
            'Introduction to Robotics and Automation',
            'Microcontrollers and Programming',
            'Sensors and Data Acquisition',
            'Motors, Actuators, and Control Systems',
            'Robot Design and Assembly',
            'IoT Integration and Connectivity',
            'Advanced Projects and Applications'
          ]
        }
      ]
    },
    {
      id: 'media',
      name: 'Media & Creative',
      icon: Palette,
      color: 'purple',
      description: 'Audio, video, design, and creative content production',
      programs: [
        {
          id: 'audio-production',
          title: 'Audio Production',
          icon: Headphones,
          description: 'Master sound recording, editing, and mixing for music, podcasts, and media production.',
          duration: '8 weeks',
          level: 'Beginner to Intermediate',
          skills: ['Pro Tools', 'Logic Pro', 'Sound Design', 'Mixing', 'Mastering', 'Podcast Production'],
          careerPaths: ['Audio Engineer', 'Music Producer', 'Podcast Producer', 'Sound Designer'],
          prerequisites: 'None',
          certification: 'Audio Production Certificate',
          overview: 'Dive into the world of professional audio production. From recording techniques to final mastering, students learn the complete audio production pipeline using industry-standard tools and techniques.',
          curriculum: [
            'Fundamentals of Sound and Acoustics',
            'Recording Techniques and Microphone Selection',
            'Digital Audio Workstations (DAWs)',
            'Editing and Post-Production',
            'Mixing Techniques and Effects Processing',
            'Mastering and Final Production',
            'Podcast and Broadcast Production',
            'Portfolio Development and Industry Practices'
          ]
        },
        {
          id: 'film-tv',
          title: 'Film & Television Production',
          icon: Camera,
          description: 'Learn cinematography, directing, screenwriting, and video editing to create compelling visual content.',
          duration: '12 weeks',
          level: 'Beginner to Advanced',
          skills: ['Cinematography', 'Video Editing', 'Directing', 'Screenwriting', 'Color Grading'],
          careerPaths: ['Video Editor', 'Cinematographer', 'Director', 'Content Creator'],
          prerequisites: 'None',
          certification: 'Film Production Certificate',
          overview: 'Master the art of visual storytelling through comprehensive training in all aspects of film and television production. Students work on real projects from concept to final delivery.',
          curriculum: [
            'Visual Storytelling and Cinematography Basics',
            'Camera Operation and Lighting Techniques',
            'Screenwriting and Pre-Production Planning',
            'Directing and Working with Talent',
            'Video Editing with Professional Software',
            'Color Grading and Post-Production',
            'Sound Design for Video',
            'Final Project: Complete Short Film Production'
          ]
        },
        {
          id: 'graphic-design',
          title: 'Graphic Design & Digital Art',
          icon: Palette,
          description: 'Develop visual design skills using industry-standard tools for branding, marketing, and digital media.',
          duration: '10 weeks',
          level: 'Beginner to Intermediate',
          skills: ['Adobe Creative Suite', 'Typography', 'Branding', 'Layout Design', 'Digital Illustration'],
          careerPaths: ['Graphic Designer', 'Brand Designer', 'Digital Artist', 'UI/UX Designer'],
          prerequisites: 'Basic computer skills',
          certification: 'Adobe Certified Associate',
          overview: 'Transform ideas into compelling visual designs. This program covers both traditional design principles and modern digital tools, preparing students for careers in graphic design and digital media.',
          curriculum: [
            'Design Principles and Color Theory',
            'Typography and Layout Design',
            'Adobe Photoshop for Digital Art',
            'Adobe Illustrator for Vector Graphics',
            'Adobe InDesign for Publication Design',
            'Branding and Identity Design',
            'Digital Marketing Materials',
            'Portfolio Development and Client Presentation'
          ]
        },
        {
          id: 'photography',
          title: 'Photography & Visual Media',
          icon: Camera,
          description: 'Master professional photography techniques, photo editing, and visual storytelling.',
          duration: '8 weeks',
          level: 'Beginner to Advanced',
          skills: ['Camera Operation', 'Lighting', 'Composition', 'Photo Editing', 'Studio Setup'],
          careerPaths: ['Professional Photographer', 'Photo Editor', 'Visual Content Creator', 'Studio Manager'],
          prerequisites: 'None',
          certification: 'Professional Photography Certificate',
          overview: 'Develop professional photography skills across multiple genres including portrait, commercial, and artistic photography. Learn both technical skills and creative vision.',
          curriculum: [
            'Camera Fundamentals and Manual Controls',
            'Composition and Visual Storytelling',
            'Lighting Techniques: Natural and Artificial',
            'Portrait and People Photography',
            'Commercial and Product Photography',
            'Photo Editing with Lightroom and Photoshop',
            'Business of Photography',
            'Portfolio Development and Marketing'
          ]
        },
        {
          id: 'game-design',
          title: 'Game Design & Development',
          icon: Gamepad2,
          description: 'Create interactive games and virtual experiences using modern game engines and design principles.',
          duration: '14 weeks',
          level: 'Intermediate',
          skills: ['Unity', 'C#', 'Game Design', '3D Modeling', 'Animation', 'User Experience'],
          careerPaths: ['Game Developer', 'Game Designer', 'VR Developer', 'Interactive Media Designer'],
          prerequisites: 'Basic programming knowledge',
          certification: 'Game Development Certificate',
          overview: 'Enter the exciting world of game development. Students learn to create engaging interactive experiences while mastering both technical and creative aspects of game design.',
          curriculum: [
            'Game Design Principles and Theory',
            'Introduction to Unity Game Engine',
            'C# Programming for Games',
            '2D Game Development and Mechanics',
            '3D Game Development and Physics',
            'User Interface and User Experience Design',
            'Game Art and Animation',
            'Publishing and Marketing Games'
          ]
        }
      ]
    },
    {
      id: 'engineering',
      name: 'Engineering & Manufacturing',
      icon: Wrench,
      color: 'green',
      description: 'Mechanical, electrical, civil, and environmental engineering',
      programs: [
        {
          id: 'mechanical',
          title: 'Mechanical Engineering Fundamentals',
          icon: Wrench,
          description: 'Learn CAD design, prototyping, and manufacturing processes for mechanical systems.',
          duration: '12 weeks',
          level: 'Intermediate',
          skills: ['CAD Design', 'Manufacturing', 'Materials Science', 'Thermodynamics', 'Mechanics'],
          careerPaths: ['Mechanical Engineer', 'Design Engineer', 'Manufacturing Engineer', 'Product Developer'],
          prerequisites: 'Basic math and physics',
          certification: 'SolidWorks Associate',
          overview: 'Build a strong foundation in mechanical engineering principles while gaining hands-on experience with modern design and manufacturing tools.',
          curriculum: [
            'Engineering Drawing and CAD Fundamentals',
            'Materials Science and Selection',
            'Mechanics and Strength of Materials',
            'Thermodynamics and Heat Transfer',
            'Manufacturing Processes and Quality Control',
            'Product Design and Development',
            'Project Management in Engineering'
          ]
        },
        {
          id: 'electrical',
          title: 'Electrical Engineering Basics',
          icon: Zap,
          description: 'Understand circuit design, electronics, and power systems fundamentals.',
          duration: '10 weeks',
          level: 'Intermediate',
          skills: ['Circuit Analysis', 'Electronics', 'PCB Design', 'Power Systems', 'Control Systems'],
          careerPaths: ['Electrical Engineer', 'Electronics Technician', 'Control Systems Engineer', 'Power Engineer'],
          prerequisites: 'Basic math and physics',
          certification: 'Electronics Fundamentals Certificate',
          overview: 'Master the fundamentals of electrical engineering through hands-on projects and theoretical understanding of electrical systems.',
          curriculum: [
            'DC and AC Circuit Analysis',
            'Electronic Components and Devices',
            'Digital Logic and Microcontrollers',
            'PCB Design and Manufacturing',
            'Power Systems and Distribution',
            'Control Systems and Automation',
            'Safety and Standards in Electrical Work'
          ]
        },
        {
          id: 'civil',
          title: 'Civil Engineering & Construction',
          icon: Building,
          description: 'Learn building design, project management, and construction technology.',
          duration: '14 weeks',
          level: 'Intermediate',
          skills: ['Structural Design', 'Project Management', 'Construction Methods', 'Building Codes', 'Surveying'],
          careerPaths: ['Civil Engineer', 'Construction Manager', 'Structural Engineer', 'Project Manager'],
          prerequisites: 'Basic math and physics',
          certification: 'Construction Management Certificate',
          overview: 'Explore the field of civil engineering with focus on sustainable construction practices and modern building technologies.',
          curriculum: [
            'Structural Engineering Principles',
            'Construction Materials and Methods',
            'Building Codes and Regulations',
            'Project Planning and Management',
            'Surveying and Site Analysis',
            'Sustainable Construction Practices',
            'Cost Estimation and Budgeting'
          ]
        },
        {
          id: 'environmental',
          title: 'Environmental Engineering',
          icon: Zap,
          description: 'Focus on sustainable design, renewable energy, and environmental systems.',
          duration: '10 weeks',
          level: 'Intermediate',
          skills: ['Renewable Energy', 'Environmental Assessment', 'Sustainability', 'Water Treatment', 'Air Quality'],
          careerPaths: ['Environmental Engineer', 'Sustainability Consultant', 'Environmental Scientist', 'Renewable Energy Specialist'],
          prerequisites: 'Basic science background',
          certification: 'Environmental Engineering Certificate',
          overview: 'Address environmental challenges through engineering solutions. Learn to design systems that protect and improve our environment.',
          curriculum: [
            'Environmental Science Fundamentals',
            'Water and Wastewater Treatment',
            'Air Pollution Control',
            'Renewable Energy Systems',
            'Environmental Impact Assessment',
            'Sustainability in Engineering',
            'Regulatory Compliance and Policy'
          ]
        }
      ]
    },
    {
      id: 'business',
      name: 'Business & Entrepreneurship',
      icon: TrendingUp,
      color: 'orange',
      description: 'Marketing, management, finance, and business development',
      programs: [
        {
          id: 'digital-marketing',
          title: 'Digital Marketing & Brand Strategy',
          icon: TrendingUp,
          description: 'Master online marketing, social media, and brand development strategies.',
          duration: '8 weeks',
          level: 'Beginner to Intermediate',
          skills: ['SEO', 'Social Media Marketing', 'Content Marketing', 'Analytics', 'Brand Strategy'],
          careerPaths: ['Digital Marketer', 'Brand Manager', 'Social Media Manager', 'Marketing Analyst'],
          prerequisites: 'None',
          certification: 'Google Analytics & Ads Certified',
          overview: 'Learn to build and promote brands in the digital age. Master the tools and strategies needed to reach and engage modern consumers.',
          curriculum: [
            'Digital Marketing Fundamentals',
            'Search Engine Optimization (SEO)',
            'Pay-Per-Click Advertising (PPC)',
            'Social Media Marketing Strategy',
            'Content Marketing and Creation',
            'Email Marketing and Automation',
            'Analytics and Performance Measurement',
            'Brand Strategy and Positioning'
          ]
        },
        {
          id: 'business-development',
          title: 'Business Development & Management',
          icon: TrendingUp,
          description: 'Learn startup creation, business planning, and operations management.',
          duration: '10 weeks',
          level: 'Intermediate',
          skills: ['Business Planning', 'Operations Management', 'Leadership', 'Strategy', 'Team Building'],
          careerPaths: ['Business Manager', 'Entrepreneur', 'Operations Manager', 'Business Consultant'],
          prerequisites: 'None',
          certification: 'Business Management Certificate',
          overview: 'Develop the skills needed to start and manage successful businesses. Learn from real-world case studies and hands-on projects.',
          curriculum: [
            'Business Model Development',
            'Market Research and Analysis',
            'Financial Planning and Management',
            'Operations and Supply Chain',
            'Leadership and Team Management',
            'Strategic Planning and Execution',
            'Legal and Regulatory Considerations',
            'Business Plan Development'
          ]
        },
        {
          id: 'financial-literacy',
          title: 'Financial Literacy & Investment',
          icon: TrendingUp,
          description: 'Understand personal finance, investment strategies, and economic principles.',
          duration: '6 weeks',
          level: 'Beginner',
          skills: ['Personal Finance', 'Investment Analysis', 'Risk Management', 'Financial Planning', 'Economics'],
          careerPaths: ['Financial Advisor', 'Investment Analyst', 'Financial Planner', 'Banking Professional'],
          prerequisites: 'Basic math skills',
          certification: 'Financial Literacy Certificate',
          overview: 'Build a strong foundation in financial literacy and investment principles. Learn to make informed financial decisions and plan for the future.',
          curriculum: [
            'Personal Finance Fundamentals',
            'Budgeting and Debt Management',
            'Investment Basics and Portfolio Theory',
            'Risk Assessment and Management',
            'Retirement and Estate Planning',
            'Economic Principles and Market Analysis',
            'Financial Technology and Tools'
          ]
        },
        {
          id: 'project-management',
          title: 'Project Management & Leadership',
          icon: Users,
          description: 'Master team management, project planning, and leadership skills.',
          duration: '8 weeks',
          level: 'Intermediate',
          skills: ['Project Planning', 'Team Leadership', 'Risk Management', 'Communication', 'Agile Methodology'],
          careerPaths: ['Project Manager', 'Team Lead', 'Program Manager', 'Operations Director'],
          prerequisites: 'Some work experience preferred',
          certification: 'Project Management Professional (PMP) Prep',
          overview: 'Develop essential leadership and project management skills. Learn methodologies and tools used by successful project managers across industries.',
          curriculum: [
            'Project Management Fundamentals',
            'Project Planning and Scheduling',
            'Risk Management and Quality Control',
            'Team Leadership and Communication',
            'Agile and Scrum Methodologies',
            'Stakeholder Management',
            'Project Closure and Evaluation'
          ]
        }
      ]
    }
  ];

  useEffect(() => {
    fetchClasses();
  }, [selectedCategory]);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }
      params.append('upcoming_only', 'true');
      
      const response = await fetch(`/api/classes?${params}`);
      if (response.ok) {
        const data = await response.json();
        setClasses(data.classes);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSelectedPrograms = () => {
    if (selectedCategory === 'all') {
      return programCategories.flatMap(cat => cat.programs);
    }
    const category = programCategories.find(cat => cat.id === selectedCategory);
    return category ? category.programs : [];
  };

  const ProgramCard = ({ program, category }) => (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
      <div className={`h-2 bg-gradient-to-r from-${category.color}-500 to-${category.color}-600`}></div>
      
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 rounded-lg bg-${category.color}-100 group-hover:bg-${category.color}-200 transition-colors`}>
            <program.icon className={`w-6 h-6 text-${category.color}-600`} />
          </div>
          <div className="text-right">
            <span className={`px-3 py-1 rounded-full text-xs font-medium bg-${category.color}-100 text-${category.color}-700`}>
              {program.level}
            </span>
          </div>
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
          {program.title}
        </h3>
        
        <p className="text-gray-600 mb-4 line-clamp-2">
          {program.description}
        </p>

        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-1" />
            {program.duration}
          </div>
          <div className="flex items-center">
            <Award className="w-4 h-4 mr-1" />
            {program.certification}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {program.skills.slice(0, 3).map((skill, index) => (
            <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
              {skill}
            </span>
          ))}
          {program.skills.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
              +{program.skills.length - 3} more
            </span>
          )}
        </div>

        <button className={`w-full bg-gradient-to-r from-${category.color}-600 to-${category.color}-700 text-white py-3 px-4 rounded-lg font-semibold hover:from-${category.color}-700 hover:to-${category.color}-800 transition-all duration-200 flex items-center justify-center space-x-2 group`}>
          <span>Learn More</span>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );

  const ClassCard = ({ classData }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900 mb-1">{classData.title}</h4>
          <p className="text-sm text-gray-600">{classData.program_category}</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            classData.format_type === 'live' 
              ? 'bg-red-100 text-red-700' 
              : 'bg-blue-100 text-blue-700'
          }`}>
            {classData.format_type}
          </span>
          {classData.is_free && (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
              Free
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center text-sm text-gray-500 space-x-4 mb-3">
        <div className="flex items-center">
          <Clock className="w-4 h-4 mr-1" />
          {new Date(classData.scheduled_date).toLocaleDateString()}
        </div>
        <div className="flex items-center">
          <Users className="w-4 h-4 mr-1" />
          {classData.enrolled_count}/{classData.max_attendees}
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
        {classData.description}
      </p>

      <button
        onClick={() => onJoinClass && onJoinClass(classData)}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Join Class
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-purple-900 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              STEAM Education Programs
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Comprehensive hands-on training programs designed to prepare you for tomorrow's technology landscape. 
              Build skills, earn certifications, and advance your career.
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-6 py-3 rounded-full font-medium transition-all duration-200 ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            All Programs
          </button>
          {programCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-200 flex items-center space-x-2 ${
                selectedCategory === category.id
                  ? `bg-${category.color}-600 text-white shadow-lg`
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              <category.icon className="w-4 h-4" />
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Programs Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {getSelectedPrograms().map((program) => {
            const category = programCategories.find(cat => 
              cat.programs.some(p => p.id === program.id)
            );
            return (
              <ProgramCard 
                key={program.id} 
                program={program} 
                category={category}
              />
            );
          })}
        </div>
      </div>

      {/* Upcoming Classes Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Upcoming Classes
            </h2>
            <p className="text-lg text-gray-600">
              Join live classes taught by industry experts and community members
            </p>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading classes...</p>
            </div>
          ) : classes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {classes.slice(0, 6).map((classData) => (
                <ClassCard key={classData.id} classData={classData} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No upcoming classes available</p>
              <p className="text-sm text-gray-400">Check back soon for new class announcements</p>
            </div>
          )}
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Start Your Learning Journey?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of students who have transformed their careers through our hands-on STEAM education programs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Browse All Programs
            </button>
            <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
              Join Our Community
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgramsPage;

