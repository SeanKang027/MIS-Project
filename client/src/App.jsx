import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import TeacherPage from './pages/TeacherPage';
import JoinPage from './pages/JoinPage';
import QuizGame from './components/QuizGame';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/teacher" element={<TeacherPage />} />
        <Route path="/join" element={<JoinPage />} />
        <Route path="/quiz" element={<QuizGame setId={1} />} />
      </Routes>
    </BrowserRouter>
  );
}
