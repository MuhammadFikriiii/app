import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Progress } from './components/ui/progress';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Switch } from './components/ui/switch';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Theme Context
const ThemeContext = createContext();

const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Initialize from localStorage on first load
    const savedTheme = localStorage.getItem('darkMode');
    return savedTheme ? JSON.parse(savedTheme) : false;
  });

  useEffect(() => {
    // Apply theme immediately on load and when it changes
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

// Theme Toggle Component
const ThemeToggle = () => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center space-x-2">
      <span className="text-sm text-slate-600 dark:text-slate-400">🌙</span>
      <Switch
        checked={isDarkMode}
        onCheckedChange={toggleTheme}
        data-testid="theme-toggle"
      />
      <span className="text-sm text-slate-600 dark:text-slate-400">🌞</span>
    </div>
  );
};

// Landing Page Component
const LandingPage = ({ onStartAssessment }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300">
      <ThemeToggle />
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-slate-800 dark:text-slate-100 mb-6 font-playfair">
            Mental Insight
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed px-4">
            Temukan kepribadian Anda melalui asesmen psikologi yang akurat berdasarkan Big Five Personality Traits. 
            Dapatkan pemahaman mendalam tentang diri Anda dalam hitungan menit.
          </p>
          <Button 
            onClick={onStartAssessment}
            size="lg"
            className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
            data-testid="start-assessment-btn"
          >
            Mulai Asesmen Gratis
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-16">
          <Card className="text-center p-4 md:p-6 border-0 shadow-md bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-emerald-100 dark:bg-emerald-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-xl md:text-2xl">🎯</span>
              </div>
              <CardTitle className="text-base md:text-lg font-semibold text-slate-700 dark:text-slate-200">Openness</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">Keterbukaan terhadap pengalaman baru</p>
            </CardContent>
          </Card>

          <Card className="text-center p-4 md:p-6 border-0 shadow-md bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-xl md:text-2xl">📋</span>
              </div>
              <CardTitle className="text-base md:text-lg font-semibold text-slate-700 dark:text-slate-200">Conscientiousness</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">Ketelitian dan kedisiplinan</p>
            </CardContent>
          </Card>

          <Card className="text-center p-4 md:p-6 border-0 shadow-md bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-xl md:text-2xl">🎪</span>
              </div>
              <CardTitle className="text-base md:text-lg font-semibold text-slate-700 dark:text-slate-200">Extraversion</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">Tingkat sosiabilitas dan energi</p>
            </CardContent>
          </Card>

          <Card className="text-center p-4 md:p-6 border-0 shadow-md bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-pink-100 dark:bg-pink-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-xl md:text-2xl">🤝</span>
              </div>
              <CardTitle className="text-base md:text-lg font-semibold text-slate-700 dark:text-slate-200">Agreeableness</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">Kerjasama dan kepercayaan</p>
            </CardContent>
          </Card>

          <Card className="text-center p-4 md:p-6 border-0 shadow-md bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-xl md:text-2xl">😌</span>
              </div>
              <CardTitle className="text-base md:text-lg font-semibold text-slate-700 dark:text-slate-200">Neuroticism</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">Stabilitas emosional</p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <h3 className="text-2xl font-bold text-slate-700 mb-6">Mengapa Memilih Mental Insight?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">⚡</span>
              </div>
              <h4 className="font-semibold text-lg text-slate-700 mb-2">Cepat & Akurat</h4>
              <p className="text-slate-600">Hanya 12 pertanyaan untuk hasil yang mendalam</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🔬</span>
              </div>
              <h4 className="font-semibold text-lg text-slate-700 mb-2">Berbasis Sains</h4>
              <p className="text-slate-600">Menggunakan model Big Five yang tervalidasi</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🎯</span>
              </div>
              <h4 className="font-semibold text-lg text-slate-700 mb-2">Personal</h4>
              <p className="text-slate-600">Hasil yang disesuaikan dengan profil Anda</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Assessment Component
const Assessment = ({ onComplete }) => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState([]);
  const [name, setName] = useState('');
  const [showNameInput, setShowNameInput] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState('');

  React.useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get(`${API}/questions`);
      setQuestions(response.data);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const handleNameSubmit = () => {
    if (name.trim()) {
      setShowNameInput(false);
    }
  };

  const handleAnswerSelect = (option) => {
    setSelectedOption(option);
    
    const newResponses = [...responses];
    const existingIndex = newResponses.findIndex(r => r.question_id === questions[currentQuestion].id);
    
    if (existingIndex !== -1) {
      newResponses[existingIndex].selected_option = option;
    } else {
      newResponses.push({
        question_id: questions[currentQuestion].id,
        selected_option: option
      });
    }
    
    setResponses(newResponses);

    if (currentQuestion < questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedOption(''); // Reset selection for next question
      }, 300);
    } else {
      submitAssessment(newResponses);
    }
  };

  const submitAssessment = async (finalResponses) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/submit-assessment`, {
        name,
        responses: finalResponses
      });
      onComplete(response.data);
    } catch (error) {
      console.error('Error submitting assessment:', error);
    } finally {
      setLoading(false);
    }
  };

  if (showNameInput) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300 flex items-center justify-center">
        <ThemeToggle />
        <Card className="w-full max-w-md mx-4 bg-white dark:bg-slate-800 border-0 shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100">Selamat Datang!</CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400">Masukkan nama Anda untuk memulai asesmen</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-700 dark:text-slate-300">Nama Lengkap</Label>
              <Input
                id="name"
                type="text"
                placeholder="Masukkan nama Anda"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleNameSubmit()}
                data-testid="name-input"
                className="dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100"
              />
            </div>
            <Button 
              onClick={handleNameSubmit}
              className="w-full bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600"
              disabled={!name.trim()}
              data-testid="submit-name-btn"
            >
              Mulai Asesmen
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300 flex items-center justify-center">
        <ThemeToggle />
        <Card className="w-full max-w-md mx-4 bg-white dark:bg-slate-800">
          <CardContent className="text-center py-8">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-teal-600 mx-auto mb-4"></div>
            <p className="text-lg text-slate-600 dark:text-slate-300">Sedang menganalisis hasil Anda...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300 flex items-center justify-center">
        <ThemeToggle />
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const question = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300 p-4">
      <ThemeToggle />
      <div className="container mx-auto max-w-4xl pt-8">
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4 space-y-2 md:space-y-0">
            <h2 className="text-lg md:text-xl font-semibold text-slate-700 dark:text-slate-200">Halo, {name}!</h2>
            <span className="text-sm text-slate-600 dark:text-slate-400" data-testid="question-counter">
              {currentQuestion + 1} dari {questions.length}
            </span>
          </div>
          <Progress value={progress} className="h-2 mb-2" />
          <p className="text-sm text-slate-600 dark:text-slate-400 text-center">{Math.round(progress)}% selesai</p>
        </div>

        <Card className="mb-8 border-0 shadow-lg bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm">
          <CardHeader className="px-4 md:px-6">
            <CardTitle className="text-lg md:text-xl text-slate-800 dark:text-slate-100" data-testid="question-text">
              {question.text}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-4 md:px-6">
            {Object.entries(question.options).map(([key, value]) => (
              <Button
                key={key}
                variant="outline"
                className={`w-full text-left p-3 md:p-4 h-auto min-h-[3rem] md:min-h-[3.5rem] justify-start transition-all duration-200 ${
                  selectedOption === key 
                    ? 'bg-teal-100 dark:bg-teal-900/50 border-teal-400 dark:border-teal-500'
                    : 'bg-white dark:bg-slate-700 hover:bg-teal-50 dark:hover:bg-slate-600 border-slate-200 dark:border-slate-600 hover:border-teal-300 dark:hover:border-teal-400'
                }`}
                onClick={() => handleAnswerSelect(key)}
                data-testid={`option-${key}`}
                style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}
              >
                <div className="flex items-start w-full">
                  <span className="font-semibold text-teal-600 dark:text-teal-400 mr-2 md:mr-3 min-w-[1.5rem] flex-shrink-0">{key}.</span>
                  <span className="text-slate-700 dark:text-slate-200 text-sm md:text-base leading-relaxed flex-1 text-left whitespace-normal">{value}</span>
                </div>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Results Component
const Results = ({ result, onRestart }) => {
  const traits = [
    {
      name: 'Keterbukaan (Openness)',
      value: result.openness,
      description: 'Seberapa terbuka Anda terhadap pengalaman baru, ide-ide kreatif, dan hal-hal tidak biasa.',
      color: 'bg-emerald-500',
      shortName: 'Openness'
    },
    {
      name: 'Kehati-hatian (Conscientiousness)', 
      value: result.conscientiousness,
      description: 'Seberapa terorganisir, bertanggung jawab, dan dapat diandalkan Anda.',
      color: 'bg-blue-500',
      shortName: 'Conscientiousness'
    },
    {
      name: 'Ekstraversi (Extraversion)',
      value: result.extraversion,
      description: 'Seberapa energik, antusias, dan mudah bergaul Anda dalam situasi sosial.',
      color: 'bg-orange-500',
      shortName: 'Extraversion'
    },
    {
      name: 'Keramahan (Agreeableness)',
      value: result.agreeableness,
      description: 'Seberapa kooperatif, percaya, dan peduli Anda terhadap orang lain.',
      color: 'bg-pink-500',
      shortName: 'Agreeableness'
    },
    {
      name: 'Neurotisisme (Neuroticism)',
      value: result.neuroticism,
      description: 'Seberapa stabil emosi Anda dan bagaimana Anda mengatasi stress.',
      color: 'bg-red-500',
      shortName: 'Neuroticism'
    }
  ];

  const getInterpretation = (value) => {
    if (value >= 80) return 'Sangat Tinggi';
    if (value >= 60) return 'Tinggi';
    if (value >= 40) return 'Sedang';
    if (value >= 20) return 'Rendah';
    return 'Sangat Rendah';
  };

  const getOverallPersonality = () => {
    const dominantTrait = traits.reduce((max, trait) => 
      trait.value > max.value ? trait : max
    );
    
    const averageScore = Math.round(traits.reduce((sum, trait) => sum + trait.value, 0) / traits.length);
    
    let personalityType = "";
    let description = "";
    
    if (result.extraversion > 60 && result.agreeableness > 60) {
      personalityType = "Pemimpin Sosial";
      description = "Anda memiliki kecenderungan untuk memimpin dalam situasi sosial dengan pendekatan yang ramah dan kooperatif.";
    } else if (result.conscientiousness > 70 && result.neuroticism < 40) {
      personalityType = "Pelaksana Handal";
      description = "Anda adalah orang yang dapat diandalkan, terorganisir, dan tenang dalam menghadapi tantangan.";
    } else if (result.openness > 70) {
      personalityType = "Inovator Kreatif";
      description = "Anda memiliki pikiran yang terbuka dan kreatif, selalu mencari pengalaman dan ide-ide baru.";
    } else if (result.agreeableness > 70 && result.neuroticism < 50) {
      personalityType = "Pendamai Bijak";
      description = "Anda cenderung mengutamakan harmoni dalam hubungan dan memiliki empati yang tinggi.";
    } else if (result.conscientiousness > 60 && result.openness > 60) {
      personalityType = "Pembelajar Sistematis";
      description = "Anda menggabungkan keterbukaan pada hal baru dengan pendekatan yang terstruktur dan terorganisir.";
    } else {
      personalityType = "Kepribadian Seimbang";
      description = "Anda memiliki keseimbangan yang baik di berbagai aspek kepribadian, dapat beradaptasi dengan berbagai situasi.";
    }

    return {
      type: personalityType,
      description,
      dominantTrait: dominantTrait.shortName,
      averageScore
    };
  };

  const personality = getOverallPersonality();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300 p-4">
      <ThemeToggle />
      <div className="container mx-auto max-w-5xl pt-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-slate-100 mb-4 font-playfair" data-testid="results-title">
            Hasil Asesmen Kepribadian
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300">Halo, {result.name}!</p>
          <p className="text-slate-600 dark:text-slate-400 mt-2 px-4">
            Berikut adalah profil kepribadian Anda berdasarkan Big Five Personality Traits
          </p>
        </div>

        {/* Overall Personality Summary */}
        <Card className="mb-8 border-0 shadow-xl bg-gradient-to-r from-teal-500 to-emerald-500 dark:from-teal-600 dark:to-emerald-600 text-white">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl md:text-3xl font-bold mb-2">{personality.type}</CardTitle>
            <div className="flex justify-center items-center space-x-4 text-teal-100">
              <div className="text-center">
                <div className="text-3xl font-bold">{personality.averageScore}%</div>
                <div className="text-sm">Skor Rata-rata</div>
              </div>
              <div className="w-px h-12 bg-teal-300"></div>
              <div className="text-center">
                <div className="text-lg font-semibold">{personality.dominantTrait}</div>
                <div className="text-sm">Trait Dominan</div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-teal-50 leading-relaxed text-sm md:text-base px-4">
              {personality.description}
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:gap-6 mb-8">
          {traits.map((trait, index) => (
            <Card key={index} className="border-0 shadow-lg bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center">
                  <CardTitle className="text-base md:text-lg text-slate-800 dark:text-slate-100 mb-2 md:mb-0">{trait.name}</CardTitle>
                  <div className="text-left md:text-right">
                    <div className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid={`trait-score-${index}`}>
                      {trait.value}%
                    </div>
                    <div className="text-xs md:text-sm text-slate-600 dark:text-slate-400">
                      {getInterpretation(trait.value)}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Progress value={trait.value} className="h-2 md:h-3 mb-3" />
                <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm leading-relaxed">{trait.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-0 shadow-lg bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm mb-8">
          <CardHeader>
            <CardTitle className="text-lg md:text-xl text-slate-800 dark:text-slate-100">Saran Pengembangan Diri</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm md:text-base">
              <div>
                <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">Kekuatan Utama:</h4>
                <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                  {traits.filter(trait => trait.value >= 60).map((trait, index) => (
                    <li key={index} className="flex items-center">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
                      {trait.shortName} ({trait.value}%)
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">Area Pengembangan:</h4>
                <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                  {traits.filter(trait => trait.value < 60).map((trait, index) => (
                    <li key={index} className="flex items-center">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                      {trait.shortName} ({trait.value}%)
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm md:text-base">
                💡 <strong>Tip:</strong> Hasil ini dapat membantu Anda memahami diri sendiri dengan lebih baik. 
                Fokus pada pengembangan area yang skornya lebih rendah sambil mempertahankan kekuatan yang sudah Anda miliki.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button 
            onClick={onRestart}
            size="lg"
            className="bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600 text-white px-6 md:px-8 py-3 rounded-full text-sm md:text-base"
            data-testid="restart-assessment-btn"
          >
            Ambil Asesmen Lagi
          </Button>
        </div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const [currentView, setCurrentView] = useState('landing'); // 'landing', 'assessment', 'results'
  const [assessmentResult, setAssessmentResult] = useState(null);

  const handleStartAssessment = () => {
    setCurrentView('assessment');
  };

  const handleAssessmentComplete = (result) => {
    setAssessmentResult(result);
    setCurrentView('results');
  };

  const handleRestart = () => {
    setCurrentView('landing');
    setAssessmentResult(null);
  };

  return (
    <ThemeProvider>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={
              <>
                {currentView === 'landing' && <LandingPage onStartAssessment={handleStartAssessment} />}
                {currentView === 'assessment' && <Assessment onComplete={handleAssessmentComplete} />}
                {currentView === 'results' && <Results result={assessmentResult} onRestart={handleRestart} />}
              </>
            } />
          </Routes>
        </BrowserRouter>
      </div>
    </ThemeProvider>
  );
}

export default App;