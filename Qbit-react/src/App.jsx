import { BrowserRouter, Routes, Route } from "react-router-dom";
import DungeonCreationPage from "./components/CreateDungeon/DungeonCreationPage.jsx";
import KahootAnswerPage from "./components/Kahoot/KahootAnswerPage.jsx";
import JoinPage from "./components/Kahoot/JoinPage.jsx";
import TeacherPage from "./components/Kahoot/TeacherPage.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DungeonCreationPage />} />
        <Route path="/join" element={<JoinPage />} />
        <Route path="/teacher" element={<TeacherPage />} />
        <Route path="/kahoot" element={<KahootAnswerPage onAnswer={i => console.log('選了:', i)} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;