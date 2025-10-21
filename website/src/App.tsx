import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import PluginDetail from './pages/PluginDetail';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/plugin/:name" element={<PluginDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
