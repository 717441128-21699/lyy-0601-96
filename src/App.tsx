import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Lobby from "@/pages/Lobby";
import Game from "@/pages/Game";
import Result from "@/pages/Result";
import StatusPage from "@/pages/game/StatusPage";
import InventoryPage from "@/pages/game/InventoryPage";
import MapPage from "@/pages/game/MapPage";
import EventPage from "@/pages/game/EventPage";
import QuizPage from "@/pages/game/QuizPage";
import TeammatePage from "@/pages/game/TeammatePage";

export default function App() {
  return (
    <Router>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<Lobby />} />
          <Route path="/game" element={<Game />} />
          <Route path="/game/status" element={<StatusPage />} />
          <Route path="/game/inventory" element={<InventoryPage />} />
          <Route path="/game/map" element={<MapPage />} />
          <Route path="/game/event" element={<EventPage />} />
          <Route path="/game/quiz" element={<QuizPage />} />
          <Route path="/game/teammate/:teammateId" element={<TeammatePage />} />
          <Route path="/result" element={<Result />} />
        </Routes>
      </AnimatePresence>
    </Router>
  );
}
