import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  Upload, 
  BookOpen, 
  GraduationCap, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  BarChart3,
  Info,
  ExternalLink,
  Plus,
  ArrowLeft,
  Copy,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Papa from 'papaparse';
import { cn } from './lib/utils';
import { Question, QuestionSet } from './types';

// --- Components ---

const Navbar = () => {
  const location = useLocation();
  const isStudentView = location.pathname.startsWith('/study');

  return (
    <nav className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to={isStudentView ? `/study/${location.pathname.split('/')[2]}` : "/"} className="flex items-center gap-2 group">
            <div className="bg-indigo-600 p-1.5 rounded-lg group-hover:rotate-6 transition-transform">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-900">StudyFlow</span>
          </Link>
          {!isStudentView && (
            <div className="flex gap-4">
              <Link to="/instructor" className="text-sm font-medium text-zinc-600 hover:text-indigo-600 transition-colors">Instructor</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

const CSVGuide = () => (
  <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 mb-8">
    <div className="flex items-start gap-4">
      <div className="bg-indigo-100 p-2 rounded-lg">
        <Info className="w-5 h-5 text-indigo-600" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-indigo-900 mb-2">CSV Format Guide</h3>
        <p className="text-sm text-indigo-700 mb-4">
          Your CSV file should include the following headers exactly as shown:
        </p>
        <div className="bg-white/50 rounded-lg p-3 font-mono text-xs overflow-x-auto whitespace-nowrap border border-indigo-200">
          question, a, b, c, d, correctAnswer, explanation, resources, topic
        </div>
        <ul className="mt-4 space-y-2 text-sm text-indigo-700 list-disc list-inside">
          <li><strong>correctAnswer</strong>: Should be 'A', 'B', 'C', or 'D'</li>
          <li><strong>topic</strong>: Used for category-based scoring</li>
          <li><strong>resources</strong>: Links or references for further study</li>
        </ul>
      </div>
    </div>
  </div>
);

// --- Pages ---

const InstructorDashboard = () => {
  const [sets, setSets] = useState<QuestionSet[]>([]);
  const [uploading, setUploading] = useState(false);
  const [setName, setSetName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/sets')
      .then(res => res.json())
      .then(setSets);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !setName) return;

    setUploading(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const questions = results.data.map((row: any) => ({
          question: row.question,
          a: row.a,
          b: row.b,
          c: row.c,
          d: row.d,
          correctAnswer: row.correctAnswer?.toUpperCase(),
          explanation: row.explanation,
          resources: row.resources,
          topic: row.topic
        }));

        const response = await fetch('/api/sets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: setName, questions })
        });

        if (response.ok) {
          const data = await response.json();
          setSetName('');
          fetch('/api/sets').then(res => res.json()).then(setSets);
        }
        setUploading(false);
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this question set? This action cannot be undone.')) return;

    const response = await fetch(`/api/sets/${id}`, { method: 'DELETE' });
    if (response.ok) {
      fetch('/api/sets').then(res => res.json()).then(setSets);
    } else {
      alert('Failed to delete question set');
    }
  };

  const copyLink = (id: string) => {
    const url = `${window.location.origin}/study/${id}`;
    navigator.clipboard.writeText(url);
    alert('Link copied to clipboard!');
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Instructor Dashboard</h1>
          <p className="text-zinc-500 mt-1">Manage your question sets and student links.</p>
        </div>
      </div>

      <CSVGuide />

      <div className="bg-white border border-zinc-200 rounded-2xl p-8 mb-12 shadow-sm">
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <Plus className="w-5 h-5 text-indigo-600" />
          Create New Question Set
        </h2>
        <div className="grid gap-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">Set Name</label>
            <input 
              type="text" 
              value={setName}
              onChange={(e) => setSetName(e.target.value)}
              placeholder="e.g., Biology 101 Midterm"
              className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">Upload CSV</label>
            <div className="relative">
              <input 
                type="file" 
                accept=".csv"
                onChange={handleFileUpload}
                disabled={!setName || uploading}
                className="hidden"
                id="csv-upload"
              />
              <label 
                htmlFor="csv-upload"
                className={cn(
                  "flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition-all",
                  !setName ? "bg-zinc-50 border-zinc-200 cursor-not-allowed" : "bg-white border-zinc-300 hover:border-indigo-500 hover:bg-indigo-50/30"
                )}
              >
                <Upload className={cn("w-8 h-8 mb-2", !setName ? "text-zinc-300" : "text-zinc-400")} />
                <span className="text-sm text-zinc-500">
                  {uploading ? "Processing..." : "Click to upload CSV file"}
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold mb-6">Your Question Sets</h2>
        {sets.length === 0 ? (
          <div className="text-center py-12 bg-zinc-50 rounded-2xl border border-zinc-200 border-dashed">
            <FileText className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
            <p className="text-zinc-500">No sets created yet. Upload your first CSV above.</p>
          </div>
        ) : (
          sets.map((set) => (
            <div key={set.id} className="bg-white border border-zinc-200 rounded-xl p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <h3 className="font-semibold text-zinc-900">{set.name}</h3>
                <p className="text-xs text-zinc-500 mt-1">Created {new Date(set.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => copyLink(set.id)}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                  Copy Student Link
                </button>
                <Link 
                  to={`/study/${set.id}`}
                  className="px-4 py-2 text-sm font-medium text-zinc-600 bg-zinc-100 rounded-lg hover:bg-zinc-200 transition-colors"
                >
                  Preview
                </Link>
                <button 
                  onClick={() => handleDelete(set.id)}
                  className="p-2 text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors"
                  title="Delete Set"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const StudyPortal = () => {
  const { id } = useParams();
  const [set, setSet] = useState<QuestionSet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/sets/${id}`)
      .then(res => res.json())
      .then(data => {
        setSet(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  if (!set) return <div className="text-center py-20">Set not found.</div>;

  return (
    <div className="max-w-4xl mx-auto py-16 px-4">
      <div className="text-center mb-16">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-block bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
        >
          Study Guide
        </motion.div>
        <h1 className="text-4xl font-bold text-zinc-900 mb-4">{set.name}</h1>
        <p className="text-zinc-500 max-w-xl mx-auto">
          Choose a study mode below to begin. Practice mode gives instant feedback, while Test mode simulates an exam environment.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Link to={`/study/${id}/practice`} className="group">
          <div className="bg-white border border-zinc-200 rounded-3xl p-8 h-full hover:border-indigo-500 hover:shadow-xl transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -mr-16 -mt-16 group-hover:bg-indigo-100 transition-colors" />
            <div className="bg-indigo-600 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 relative z-10">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900 mb-3">Option A: Practice Mode</h2>
            <p className="text-zinc-500 mb-6">
              Answer questions one by one with instant feedback, explanations, and additional study resources.
            </p>
            <div className="flex items-center text-indigo-600 font-semibold gap-2">
              Start Practice <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </Link>

        <Link to={`/study/${id}/test-setup`} className="group">
          <div className="bg-white border border-zinc-200 rounded-3xl p-8 h-full hover:border-emerald-500 hover:shadow-xl transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -mr-16 -mt-16 group-hover:bg-emerald-100 transition-colors" />
            <div className="bg-emerald-600 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 relative z-10">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900 mb-3">Option B: Test Mode</h2>
            <p className="text-zinc-500 mb-6">
              Simulate a real test. Select the number of questions and get a detailed score report by topic at the end.
            </p>
            <div className="flex items-center text-emerald-600 font-semibold gap-2">
              Start Test <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

const PracticeMode = () => {
  const { id } = useParams();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/sets/${id}`)
      .then(res => res.json())
      .then(data => {
        const shuffled = [...data.questions].sort(() => Math.random() - 0.5);
        setQuestions(shuffled);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  if (!questions.length) return <div>No questions available.</div>;

  const currentQ = questions[currentIndex];

  const handleAnswer = (answer: string) => {
    if (isLocked) return;
    setSelectedAnswer(answer);
  };

  const lockAnswer = () => {
    if (!selectedAnswer) return;
    setIsLocked(true);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setIsLocked(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <Link to={`/study/${id}`} className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Portal
      </Link>

      <div className="mb-8">
        <div className="flex justify-between items-end mb-4">
          <span className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Question {currentIndex + 1} of {questions.length}</span>
          <span className="text-xs font-medium text-zinc-400 bg-zinc-100 px-2 py-1 rounded-md">{currentQ.topic}</span>
        </div>
        <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
          <motion.div 
            className="bg-indigo-600 h-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-3xl p-8 shadow-sm">
        <h2 className="text-2xl font-bold text-zinc-900 mb-8 leading-tight">{currentQ.question_text}</h2>
        
        <div className="grid gap-4 mb-8">
          {['A', 'B', 'C', 'D'].map((key) => {
            const optionText = (currentQ as any)[`option_${key.toLowerCase()}`];
            const isSelected = selectedAnswer === key;
            const isCorrect = currentQ.correct_answer === key;
            
            let variantClass = "border-zinc-200 hover:border-indigo-200 hover:bg-indigo-50/30";
            if (isSelected) variantClass = "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-600/20";
            if (isLocked) {
              if (isCorrect) variantClass = "border-emerald-600 bg-emerald-50 text-emerald-900";
              else if (isSelected && !isCorrect) variantClass = "border-rose-600 bg-rose-50 text-rose-900";
              else variantClass = "border-zinc-100 opacity-50";
            }

            return (
              <button
                key={key}
                disabled={isLocked}
                onClick={() => handleAnswer(key)}
                className={cn(
                  "flex items-center gap-4 p-5 rounded-2xl border text-left transition-all duration-200",
                  variantClass
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0",
                  isSelected ? "bg-indigo-600 text-white" : "bg-zinc-100 text-zinc-500"
                )}>
                  {key}
                </div>
                <span className="font-medium">{optionText}</span>
                {isLocked && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 ml-auto" />}
                {isLocked && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 ml-auto" />}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {!isLocked ? (
            <button
              disabled={!selectedAnswer}
              onClick={lockAnswer}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Lock Answer
            </button>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className={cn(
                "p-6 rounded-2xl",
                selectedAnswer === currentQ.correct_answer ? "bg-emerald-50 border border-emerald-100" : "bg-rose-50 border border-rose-100"
              )}>
                <h4 className="font-bold text-zinc-900 mb-2">Explanation</h4>
                <p className="text-zinc-700 leading-relaxed">{currentQ.explanation}</p>
                {currentQ.resources && (
                  <div className="mt-4 pt-4 border-t border-zinc-200/50">
                    <h5 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Additional Resources</h5>
                    <a href={currentQ.resources} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline flex items-center gap-1 text-sm font-medium">
                      Study Material <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
              <button
                onClick={nextQuestion}
                className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all flex items-center justify-center gap-2"
              >
                {currentIndex === questions.length - 1 ? "Finish Practice" : "Next Question"}
                <ChevronRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const TestMode = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [testQuestions, setTestQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [setupMode, setSetupMode] = useState(true);
  const [numQuestions, setNumQuestions] = useState(10);

  useEffect(() => {
    fetch(`/api/sets/${id}`)
      .then(res => res.json())
      .then(data => {
        setQuestions(data.questions);
        setLoading(false);
      });
  }, [id]);

  const startTest = () => {
    // Group by topic
    const byTopic: Record<string, Question[]> = {};
    questions.forEach(q => {
      if (!byTopic[q.topic]) byTopic[q.topic] = [];
      byTopic[q.topic].push(q);
    });

    const topics = Object.keys(byTopic);
    const selected: Question[] = [];
    
    // Ensure at least one from each topic
    topics.forEach(topic => {
      const pool = byTopic[topic];
      selected.push(pool[Math.floor(Math.random() * pool.length)]);
    });

    // Fill remaining
    const remainingPool = questions.filter(q => !selected.includes(q));
    const countToFill = Math.min(numQuestions - selected.length, remainingPool.length);
    
    for (let i = 0; i < countToFill; i++) {
      const idx = Math.floor(Math.random() * remainingPool.length);
      selected.push(remainingPool.splice(idx, 1)[0]);
    }

    setTestQuestions(selected.sort(() => Math.random() - 0.5));
    setSetupMode(false);
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;

  if (setupMode) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4">
        <div className="bg-white border border-zinc-200 rounded-3xl p-10 shadow-sm text-center">
          <div className="bg-emerald-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <BarChart3 className="w-8 h-8 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Test Setup</h1>
          <p className="text-zinc-500 mb-8">How many questions would you like to be tested on? We'll ensure all topics are covered.</p>
          
          <div className="mb-8">
            <input 
              type="range" 
              min="1" 
              max={questions.length} 
              value={numQuestions}
              onChange={(e) => setNumQuestions(parseInt(e.target.value))}
              className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <div className="flex justify-between mt-2 text-sm font-bold text-zinc-400">
              <span>1</span>
              <span className="text-emerald-600 text-lg">{numQuestions} Questions</span>
              <span>{questions.length}</span>
            </div>
          </div>

          <button 
            onClick={startTest}
            className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all"
          >
            Start Test
          </button>
        </div>
      </div>
    );
  }

  const currentQ = testQuestions[currentIndex];
  const selectedAnswer = answers[currentIndex];

  const handleAnswer = (answer: string) => {
    setAnswers({ ...answers, [currentIndex]: answer });
  };

  const nextQuestion = () => {
    if (currentIndex < testQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsFinished(true);
    }
  };

  const prevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  if (isFinished) {
    const score = testQuestions.reduce((acc, q, idx) => {
      return acc + (answers[idx] === q.correct_answer ? 1 : 0);
    }, 0);

    const topicScores: Record<string, { correct: number, total: number }> = {};
    testQuestions.forEach((q, idx) => {
      if (!topicScores[q.topic]) topicScores[q.topic] = { correct: 0, total: 0 };
      topicScores[q.topic].total += 1;
      if (answers[idx] === q.correct_answer) topicScores[q.topic].correct += 1;
    });

    return (
      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-white border border-zinc-200 rounded-3xl p-10 shadow-sm mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2">Test Results</h1>
          <p className="text-zinc-500 mb-8">Great job completing the test! Here's how you performed.</p>
          
          <div className="flex justify-center gap-12 mb-12">
            <div className="text-center">
              <div className="text-5xl font-black text-emerald-600 mb-1">{Math.round((score / testQuestions.length) * 100)}%</div>
              <div className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Overall Score</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-black text-zinc-900 mb-1">{score}/{testQuestions.length}</div>
              <div className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Questions Correct</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-left">
            {Object.entries(topicScores).map(([topic, stats]) => (
              <div key={topic} className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-zinc-900">{topic}</span>
                  <span className="text-sm font-bold text-emerald-600">{Math.round((stats.correct / stats.total) * 100)}%</span>
                </div>
                <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full" 
                    style={{ width: `${(stats.correct / stats.total) * 100}%` }}
                  />
                </div>
                <div className="text-[10px] font-bold text-zinc-400 mt-2 uppercase tracking-tighter">
                  {stats.correct} of {stats.total} Correct
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold px-4">Question Review</h2>
          {testQuestions.map((q, idx) => (
            <div key={idx} className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h3 className="text-lg font-bold text-zinc-900 leading-snug">{idx + 1}. {q.question_text}</h3>
                {answers[idx] === q.correct_answer ? (
                  <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> Correct
                  </div>
                ) : (
                  <div className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shrink-0">
                    <XCircle className="w-3 h-3" /> Incorrect
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                {['A', 'B', 'C', 'D'].map(key => (
                  <div key={key} className={cn(
                    "p-3 rounded-xl border text-sm",
                    q.correct_answer === key ? "bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold" : 
                    answers[idx] === key ? "bg-rose-50 border-rose-200 text-rose-900" : "bg-zinc-50 border-zinc-100 text-zinc-500"
                  )}>
                    <span className="font-bold mr-2">{key}.</span> {(q as any)[`option_${key.toLowerCase()}`]}
                  </div>
                ))}
              </div>

              <div className="bg-zinc-50 p-4 rounded-xl text-sm text-zinc-600">
                <span className="font-bold text-zinc-900 block mb-1">Explanation:</span>
                {q.explanation}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <button 
            onClick={() => navigate(`/study/${id}`)}
            className="px-8 py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all flex items-center gap-2 mx-auto"
          >
            <RotateCcw className="w-5 h-5" /> Retake or Change Mode
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <div className="mb-8">
        <div className="flex justify-between items-end mb-4">
          <span className="text-sm font-bold text-emerald-600 uppercase tracking-widest">Question {currentIndex + 1} of {testQuestions.length}</span>
          <span className="text-xs font-medium text-zinc-400 bg-zinc-100 px-2 py-1 rounded-md">{currentQ.topic}</span>
        </div>
        <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
          <motion.div 
            className="bg-emerald-600 h-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / testQuestions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-3xl p-8 shadow-sm">
        <h2 className="text-2xl font-bold text-zinc-900 mb-8 leading-tight">{currentQ.question_text}</h2>
        
        <div className="grid gap-4 mb-8">
          {['A', 'B', 'C', 'D'].map((key) => {
            const optionText = (currentQ as any)[`option_${key.toLowerCase()}`];
            const isSelected = selectedAnswer === key;
            
            return (
              <button
                key={key}
                onClick={() => handleAnswer(key)}
                className={cn(
                  "flex items-center gap-4 p-5 rounded-2xl border text-left transition-all duration-200",
                  isSelected ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600/20" : "border-zinc-200 hover:border-emerald-200 hover:bg-emerald-50/30"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0",
                  isSelected ? "bg-emerald-600 text-white" : "bg-zinc-100 text-zinc-500"
                )}>
                  {key}
                </div>
                <span className="font-medium">{optionText}</span>
              </button>
            );
          })}
        </div>

        <div className="flex gap-4">
          <button
            onClick={prevQuestion}
            disabled={currentIndex === 0}
            className="flex-1 py-4 bg-zinc-100 text-zinc-600 rounded-2xl font-bold hover:bg-zinc-200 disabled:opacity-30 transition-all flex items-center justify-center gap-2"
          >
            <ChevronLeft className="w-5 h-5" /> Previous
          </button>
          <button
            onClick={nextQuestion}
            disabled={!selectedAnswer}
            className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {currentIndex === testQuestions.length - 1 ? "Finish Test" : "Next Question"}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

const Home = () => (
  <div className="max-w-5xl mx-auto py-24 px-4 text-center">
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-indigo-600 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-xl shadow-indigo-200"
    >
      <GraduationCap className="w-10 h-10 text-white" />
    </motion.div>
    <h1 className="text-6xl font-black text-zinc-900 mb-6 tracking-tight">
      Master Any Subject with <span className="text-indigo-600">StudyFlow</span>
    </h1>
    <p className="text-xl text-zinc-500 max-w-2xl mx-auto mb-12 leading-relaxed">
      The ultimate platform for instructors to create interactive study guides and for students to achieve academic excellence through smart practice.
    </p>
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      <Link to="/instructor" className="px-10 py-5 bg-zinc-900 text-white rounded-2xl font-bold text-lg hover:bg-zinc-800 transition-all shadow-lg hover:shadow-zinc-200">
        I'm an Instructor
      </Link>
      <div className="px-10 py-5 bg-white border border-zinc-200 text-zinc-600 rounded-2xl font-bold text-lg">
        Students: Use your instructor's link
      </div>
    </div>
  </div>
);

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/instructor" element={<InstructorDashboard />} />
          <Route path="/study/:id" element={<StudyPortal />} />
          <Route path="/study/:id/practice" element={<PracticeMode />} />
          <Route path="/study/:id/test-setup" element={<TestMode />} />
        </Routes>
      </div>
    </Router>
  );
}
