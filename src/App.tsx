import { useEconomyStore } from "./store/useEconomyStore";
import Dashboard from "./components/Dashboard";
import MainMenu from "./components/MainMenu";

function App() {
  const gameState = useEconomyStore(s => s.gameState);

  return gameState === 'MENU' ? <MainMenu /> : <Dashboard />;
}

export default App;
