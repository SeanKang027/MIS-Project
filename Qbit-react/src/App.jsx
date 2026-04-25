import { BrowserRouter, Routes, Route } from "react-router-dom";
import DungeonCreationPage from "./components/CreateDungeon/DungeonCreationPage.jsx";
import KahootAnswerPage from "./components/Kahoot/KahootAnswerPage.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DungeonCreationPage />} />
        <Route
          path="/kahoot"
          element={
            <KahootAnswerPage
              question="台灣最高的山是哪一座？"
              options={['玉山', '雪山', '秀姑巒山', '南湖大山']}
              onAnswer={(_i, text) => console.log('選了:', text)}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;